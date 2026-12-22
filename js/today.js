/**
 * 「今天」首页：把 today-core 算好的五张卡片画出来。
 *
 * 卡片上半部是进入板块的链接，底栏蓝色「打印」是另一个链接（板块页 + #print），
 * 板块页会先把纸渲染出来、在纸上方弹一条「确认打印」，家长看一眼再印 —— 用户定的规矩：
 * 首页不直接弹打印对话框。
 *
 * 文字全部来自固定文案、大纲常量和数字，没有用户输入（口算/数独的自定义标题不在卡片上用），
 * 可以直接拼 HTML。
 */
;(function (root) {
  'use strict'

  var doc = root.document
  var S = root.SumSum

  function storage() {
    try {
      /* 多孩子：读当前孩子的记录（js/store.js），不能直接给 localStorage（那是大宝的键名） */
      return S.store && S.store.asStorage ? S.store.asStorage() : root.localStorage
    } catch (e) {
      return { getItem: function () { return null } }
    }
  }

  var PLAY_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>'

  /*
   * 2026-11 改版：首页是一张「书桌」，今天每个板块的纸按 A4 比例缩小摆在上面，纸面画的是
   * 它真正的样子（田字格里是真字、拼音是今天卷上的真题），纸下面写这张纸是什么、两个按钮。
   * 分「练习」「游戏」两排，与左栏分组一致。纸面元素一律用 cqw（纸宽的百分比）排，纸多大都等比。
   */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    })
  }

  function paper(o) {
    return '<article class="dk-item' + (o.off ? ' dk-off' : '') + '">' +
      '<a class="dk-paper" href="' + o.href + '" aria-label="进入' + o.name + '">' +
        '<div class="pp ' + (o.cls || '') + '" aria-hidden="true">' +
          '<div class="pp-head"><b>' + esc(o.sheetTitle) + '</b><span>' + (o.sheetMeta || '姓名＿＿＿') + '</span></div>' +
          o.face +
        '</div>' +
      '</a>' +
      '<div class="dk-cap">' +
        '<p class="dk-kind">' + o.name + '<span>' + o.kind + '</span>' +
          (o.mins ? '<em class="dk-min">约 ' + o.mins + ' 分钟</em>' : '') + '</p>' +
        '<h3><a href="' + o.href + '">' + esc(o.title) + '</a></h3>' +
        (o.lines || '') +
        (o.off ? '<p class="dk-turn">' + esc(o.off) + '</p>' : '') +
        '<div class="dk-act">' +
          '<a class="btn btn-primary btn-sm" href="' + o.printHref + '">' + o.printText + '</a>' +
          '<a class="dk-more" href="' + o.href + '">' + o.more + '</a>' +
        '</div>' +
      '</div>' +
    '</article>'
  }

  function rows(n, cls) {
    var out = ''
    for (var i = 0; i < n; i++) out += '<i class="' + (cls || '') + '"></i>'
    return out
  }

  function aoshuCard(a, off) {
    /* 一三五（today-core mathPlan）：卡片换成综合复习卷，还没学完也一样 */
    var lesson = a.next && !a.review
    var lines = '<p class="dk-meta">' +
      (a.review ? '学过的课混合出题，到期的错题先出' : a.next ? (a.video ? '<span class="dk-vid">' + PLAY_SVG + '讲解视频 ' + a.video.dur + '</span>' : '') + esc(a.parts)
        : '从学过的课里混合出题') + '</p>' +
      '<div class="dk-prog"><div class="progress"><i style="width:' + (a.learned / a.total) * 100 + '%"></i></div>' +
      '<span>' + esc(a.book || '') + ' 已学 ' + a.learned + ' / ' + a.total + '</span></div>' +
      /* 主题的普通课学完了，提示可以挑战进阶课（不进主线，点了才去） */
      (a.adv && !a.review ? '<p class="dk-note">「' + esc(a.adv.theme) + '」学完了，可以挑战 <a href="aoshu.html?topic=' + encodeURIComponent(a.adv.id) + '&review=false">' + esc(a.adv.name) + '</a></p>' : '') +
      /* 周末有事、改在一三五学新课（站长 12-03）：综合卷卡片上留一条直达下一课的链接 */
      (a.review ? '<p class="dk-note">今天要学新课：<a href="aoshu.html?topic=' + encodeURIComponent(a.next.id) + '&review=false#print">' +
        esc(a.next.lessonNo) + ' · ' + esc(a.next.name) + '</a></p>' : '')
    var face = '<div class="pp-sec">讲解</div>' + rows(3, 'pp-ln') +
      '<div class="pp-figs"><span></span><span></span><span></span></div>' +
      '<div class="pp-sec">练习</div>' + rows(2, 'pp-ln') + '<div class="pp-figs pp-figs-sm"><span></span><span></span></div>' + rows(2, 'pp-ln')
    return paper({
      name: '奥数', mins: a.minutes, kind: a.review ? '综合复习' : a.next ? '接着学' : '全部学完',
      href: a.href, printHref: a.printHref, cls: 'pp-aoshu', off: off,
      sheetTitle: lesson ? a.next.lessonNo + ' · ' + a.next.name : '综合复习',
      face: face,
      title: lesson ? a.next.lessonNo + ' · ' + a.next.name : a.review ? '综合复习卷' : '出一张综合复习卷',
      lines: lines,
      printText: lesson ? '打印本课' : '打印复习卷',
      more: '换一课'
    })
  }

  function shiziCard(z) {
    var chars = z.chars || []
    var rj = z.book && z.book !== 'hongen'
    var face = '<div class="pp-zi">' + chars.map(function (c) { return '<span>' + esc(c) + '</span>' }).join('') + '</div>'
    var isWeek = z.mode === 'week'
    var isDaily = z.mode === 'daily'
    var weeks = ''
    for (var i = 1; i <= z.weeks; i++) weeks += '<i' + (i === z.week ? ' class="on"' : i < z.week ? ' class="past"' : '') + '></i>'
    var meta = '错字集 ' + z.wrong + ' 个' + (z.repeats ? '，其中 ' + z.repeats + ' 个反复错' : '') +
      /* 到期的比卷上放得下的多：告诉家长其余的在排队，别以为今天要考几十个 */
      (isDaily && z.due > z.dueOnSheet ? '；' + z.due + ' 个已到期，排队考' : '')
    return paper({
      name: '识字', mins: z.minutes, kind: isWeek ? '本周复习' : isDaily ? '每日一卷' : '错字集',
      href: z.href, printHref: z.printHref, cls: 'pp-shizi',
      sheetTitle: isWeek ? (rj ? '识字检查 · ' + z.unitName : '识字 · 第 ' + z.week + ' 周') : isDaily ? '识字 · 每日一卷' : '识字 · 错字卷',
      face: face,
      title: isWeek
        ? (rj ? z.unitName + ' · 单元检查' : '第 ' + z.week + ' 周 · 第 ' + z.from + '–' + z.to + ' 字')
        : isDaily ? '今天 20 个字' + (z.dueOnSheet ? '（其中错字 ' + z.dueOnSheet + ' 个）' : '') : '错字卷 · ' + z.wrong + ' 个字',
      lines: '<p class="dk-meta">' + meta + '</p>' +
        (rj
          ? '<p class="dk-note">' + esc(z.bookShort) + ' · 学到 ' + esc(z.lessonLabel) + '</p>' +
            (z.xie ? '<p class="dk-note dk-xie">写字：<a href="' + z.xie.href + '">' + esc(z.xie.label) + ' · ' + esc(z.xie.chars) + '</a></p>' : '')
          /* 某恩字序 16 周跑完一遍后进入全量滚动复习（2026-12-03 站长）：周进度条没意义了，什么都不写 */
          : z.week >= z.weeks ? ''
          : '<div class="dk-prog"><div class="weeks">' + weeks + '</div><span>第 ' + z.week + ' / ' + z.weeks + ' 周</span></div>'),
      printText: isWeek ? (rj ? '打印检查卷' : '打印本周卷') : isDaily ? '打印今日卷' : '打印错字卷',
      more: '标记错字'
    })
  }

  /* 口算缩略图上的算式只是示意（真题每次打印都换），按 20 以内排得像一张真卷 */
  var KS = ['8 + 5', '13 − 6', '7 + 9', '15 − 8', '6 + 6', '12 − 4', '9 + 3', '17 − 9', '4 + 8', '11 − 5', '5 + 7', '16 − 7', '8 + 8', '14 − 6', '3 + 9', '18 − 9']
  function kousuanCard(k, off) {
    var face = '<ol class="pp-calc">' + KS.map(function (q) { return '<li>' + q + ' =<i></i></li>' }).join('') + '</ol>'
    return paper({
      name: '口算', mins: k.minutes, kind: '上次的设置',
      href: k.href, printHref: k.printHref, cls: 'pp-kousuan', off: off,
      sheetTitle: k.title, sheetMeta: '得分＿＿',
      face: face,
      title: k.title,
      lines: '<p class="dk-meta">' + esc(k.meta) + '</p><p class="dk-note">每次打印都换一批新题</p>',
      printText: '打印',
      more: '调设置'
    })
  }

  function board(n, given) {
    var cells = ''
    for (var i = 0; i < n * n; i++) cells += '<span>' + (given[i] || '') + '</span>'
    return '<div class="pp-board" style="--n:' + n + '">' + cells + '</div>'
  }

  function shuduCard(d) {
    var g = { 0: 1, 3: 4, 5: 3, 10: 2, 12: 4, 15: 1, 6: 2 }
    return paper({
      name: '数独', mins: d.minutes, kind: '上次的设置',
      href: d.href, printHref: d.printHref, cls: 'pp-games',
      sheetTitle: '数独', face: board(4, g) + board(4, { 1: 2, 4: 3, 9: 1, 14: 4, 7: 1, 11: 3 }),
      title: d.title,
      lines: '<p class="dk-meta">' + esc(d.meta) + '</p><p class="dk-note">也能在屏幕上直接玩</p>',
      printText: '打印',
      more: '换难度'
    })
  }

  function pinyinCard(p) {
    var items = (p.items && p.items.length ? p.items : ['b', 'd', 'p', 'q'])
    var face = '<div class="pp-sec">读一读</div><ol class="pp-py">' + items.map(function (t) {
      return '<li><span>' + esc(t) + '</span><i></i></li>'
    }).join('') + '</ol><div class="pp-sec">拼一拼</div><ol class="pp-py pp-py-sm"><li><span>bā</span><i></i></li><li><span>dī</span><i></i></li></ol>' +
      '<div class="pp-sec">换题再试</div><ol class="pp-py pp-py-sm"><li><span>pá</span><i></i></li><li><span>qí</span><i></i></li></ol>' +
      '<div class="pp-parent">' + rows(3, 'pp-ln') + '</div>'
    return paper({
      name: '拼音', mins: p.minutes, kind: '每日练习',
      href: p.href, printHref: p.printHref || p.href, cls: 'pp-pinyin',
      sheetTitle: '拼音练习', face: face,
      title: p.title,
      lines: '<p class="dk-meta">' + (p.printHref
        ? p.groups + ' 组，' + (p.count ? '已打分 ' + p.count + ' 题' : '还没练') : '也可以按需要手选专题') + '</p>' +
        '',
      printText: p.printHref ? '打印今日卷' : '选专题',
      more: '去打分'
    })
  }

  /* 几个游戏的纸面示意 */
  var GAME_FACE = {
    /* 火柴：一道错的小火柴算式 6+3=8（纸面示意，不是题） */
    huochai: function () {
      var S = { a: [2, 2, 8, 2], b: [8, 2, 8, 9], c: [8, 9, 8, 16], d: [2, 16, 8, 16], e: [2, 9, 2, 16], f: [2, 2, 2, 9], g: [2, 9, 8, 9] }
      var D = { 6: 'acdefg', 3: 'abcdg', 8: 'abcdefg' }
      function line(p, dx) {
        return '<line x1="' + (p[0] + dx) + '" y1="' + p[1] + '" x2="' + (p[2] + dx) + '" y2="' + p[3] + '"/>'
      }
      function digit(d, dx) {
        return D[d].split('').map(function (k) { return line(S[k], dx) }).join('')
      }
      var body = digit(6, 0) + line([11, 9, 17, 9], 0) + line([14, 6, 14, 12], 0) + digit(3, 18) +
        line([29, 7, 35, 7], 0) + line([29, 11, 35, 11], 0) + digit(8, 36)
      return '<svg class="pp-match" viewBox="0 0 46 18" aria-hidden="true">' + body + '</svg>'
    },
    mima: function () {
      var rowsHtml = ''
      var marks = ['●○', '●', '○○', '●●']
      for (var i = 0; i < 4; i++) {
        rowsHtml += '<div class="pp-lock"><span>' + [3, 1, 4, 2][i] + '</span><span>' + [5, 2, 6, 1][i] + '</span><span>' + [2, 6, 3, 5][i] +
          '</span><em>' + marks[i] + '</em></div>'
      }
      return rowsHtml + '<div class="pp-lock pp-lock-ans"><span></span><span></span><span></span></div>'
    },
    zhizhi: function () {
      var heart = '0101011111111110111000100'
      var cells = ''
      for (var i = 0; i < 25; i++) cells += '<span' + (heart[i] === '1' ? ' class="on"' : '') + '></span>'
      return '<div class="pp-nono"><div class="pp-board pp-board-fill" style="--n:5">' + cells + '</div></div>'
    },
    zuoyou: function () { /* 左右两个箭头，跟侧栏图标一样 */
      return '<svg class="pp-lr" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 7.5L4.5 12 9 16.5M4.5 12h5M15 7.5l4.5 4.5-4.5 4.5M19.5 12h-5M12 5v14" fill="none" stroke="#111" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    },
    migong: function () { /* 一张 5×5 小迷宫（左上进、右下出），跟纸上的样子一致 */
      return '<svg class="pp-maze" viewBox="-0.2 -0.2 5.4 5.4" aria-hidden="true"><path d="M0 0v1M1 0h1M1 0v1M2 0h1M3 0h1M3 0v1M4 0h1M5 0v1M0 1v1M1 1v1M2 1v1M3 1v1M4 1v1M5 1v1M0 2v1M2 2h1M2 2v1M3 2h1M4 2v1M5 2v1M0 3v1M1 3h1M2 3v1M3 3v1M4 3v1M5 3v1M0 4h1M0 4v1M0 5h1M1 5h1M2 5h1M3 4v1M3 5h1M5 4v1" fill="none" stroke="#111" stroke-width="0.09" stroke-linecap="square"/></svg>'
    }
  }
  var GAME_TEXT = {
    huochai: { name: '火柴', note: '动一根火柴让算式变对', more: '换难度' },
    mima: { name: '密码', note: '看线索推出密码', more: '换难度' },
    zhizhi: { name: '数织', note: '涂完是一幅小图', more: '换难度' },
    migong: { name: '迷宫', note: '拿笔从起点画到出口', more: '换难度' },
    zuoyou: { name: '左右', note: '分清左手和右手', more: '换难度' }
  }
  function gameCard(g) {
    var t = GAME_TEXT[g.key]
    return paper({
      name: t.name, mins: g.minutes, kind: '上次的设置',
      href: g.href, printHref: g.printHref, cls: 'pp-games pp-' + g.key,
      sheetTitle: t.name + ' · ' + g.title.split(' · ')[0], face: GAME_FACE[g.key](),
      title: g.title,
      lines: '<p class="dk-meta">' + esc(g.meta) + '</p><p class="dk-note">' + t.note + '</p>',
      printText: '打印',
      more: t.more
    })
  }

  function shelf(title, items) {
    return '<section class="dk-shelf" aria-label="' + title + '"><h2>' + title + '</h2><div class="dk-row' + (items.length === 5 ? ' dk-row-5' : '') + '">' + items.join('') + '</div></section>'
  }

  var data = S.today.build(storage(), new Date())
  doc.getElementById('today-date').textContent = data.date + ' · 一页纸，五分钟，挑两三张就够'
  /* 免费版（2026-11-24 放开注册；11-25 游戏组全部开放；11-27 识字、拼音开放每日一张）：
     摆口算、识字、拼音和五个游戏；会员才有的列在下面 */
  var LOCKED_LIST = [
    ['/huiyuan', '打分和错题复习', '点出孩子做错的题，后面的纸把错题再出几遍，做对了才算会'],
    ['/cuoti', '错题本', '数学、语文各一本，看每道错题过关没有，能印错题卷'],
    ['/aoshu', '奥数', '前五课和数独免费，全部 110 课和讲解视频开通会员'],
    ['/shizi', '识字 · 单元检查与错字集', '单元检查卷、错字集整页打印'],
    ['/pinyin?view=lessons', '拼音 · 课程与专题', '照课本一课一课讲，难点分类集中练']
  ]
  function lockedShelf() {
    return '<section class="dk-shelf dk-locked" aria-label="会员"><h2>会员 · 付费或填邀请码开通</h2><div class="dk-lock-list">' +
      LOCKED_LIST.map(function (x) {
        return '<a href="' + x[0] + '"><b>' + x[1] + '</b><span>' + x[2] + '</span></a>'
      }).join('') + '</div></section>'
  }
  /* 数学按星期轮（today-core mathPlan）：今天轮到的排最前，另一门挪到最后、写下次哪天打 */
  function mathShelf() {
    var m = data.math
    var mid = [shiziCard(data.shizi), pinyinCard(data.pinyin)]
    return m.turn === 'kousuan'
      ? [kousuanCard(data.kousuan)].concat(mid, aoshuCard(data.aoshu, '今天轮口算，奥数' + m.next + '再打'))
      : [aoshuCard(data.aoshu)].concat(mid, kousuanCard(data.kousuan, '今天轮奥数，口算' + m.next + '再打'))
  }
  doc.getElementById('today-cards').innerHTML = root.__SUMSUM_PLAN === 'free'
    ? shelf('练习', [shiziCard(data.shizi), kousuanCard(data.kousuan), pinyinCard(data.pinyin)]) + shelf('游戏', [shuduCard(data.shudu)].concat(data.games.map(gameCard))) + lockedShelf()
    : shelf('练习', mathShelf()) +
      shelf('游戏', [shuduCard(data.shudu)].concat(data.games.map(gameCard)))

  /* 打分带来的提醒：各板块没打分的纸、口算升档、奥数再练 / 复习卷 */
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
  /* 7 天体验的提醒：中间层写进网页的登录信息，account.js 还没把它清掉（本脚本在 account.js 前面） */
  var trial = S.today.trialNote ? S.today.trialNote(root.__SUMSUM_ME, Date.now()) : null
  function z2(n) { return (n < 10 ? '0' : '') + n }
  function todayKey() {
    var d = new Date()
    return d.getFullYear() + '-' + z2(d.getMonth() + 1) + '-' + z2(d.getDate())
  }
  function paintMarks() {
    if (!marksBox || !S.today.markNotes || !S.store) return
    var n = S.today.markNotes(S.store, todayKey())
    var rows = []
    if (trial && trial.left) {
      rows.push('<p><span>会员体验还剩 <b>' + trial.left + '</b> 天。到期后识字每日一卷、写字、复习卷、拼音今日卷、口算和游戏照常免费；' +
        '奥数第 4 课以后、单元检查、拼音课程和专题要开通会员。孩子的记录都会留着。</span></p>')
    } else if (trial && trial.ended) {
      rows.push('<p><span>7 天会员体验已结束。识字每日一卷、写字、复习卷、拼音今日卷、口算和游戏照常免费，孩子的记录都在；' +
        '有邀请码可以在账号里填，开通后马上接着用。</span></p>')
    }
    /* 孩子档案（js/profile.js）：「学到哪」三周没改，问一声还在不在这儿 */
    var PF = S.profile
    /* 老用户：口算已经按教材出题的，悄悄推出档案（不弹框） */
    if (PF && !PF.get(S.store)) {
      var guess = PF.infer(S.store)
      if (guess.kid) PF.save(S.store, guess.kid)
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
        go = '/shizi'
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
    if (n.pending && root.__SUMSUM_PLAN === 'full') {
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
    /* 一三五卡片本身就是综合复习卷，不再重复提醒 */
    if (n.aoshuDue.length >= 3 && !data.aoshu.review) {
      /* 2026-12-02 起综合复习卷自己会先出到期的错题：只打开综合复习卷，不再带 reviewTopics（会冲掉家长勾好的范围） */
      rows.push('<p><span>奥数有 <b>' + n.aoshuDue.length + '</b> 课待复习（上次有错题），综合复习卷会先出勾选范围里到期的题。' +
        '</span><a class="btn btn-sm" href="aoshu.html?review=true#print">打印综合复习卷</a></p>')
    }
    marksBox.innerHTML = rows.join('')
    marksBox.hidden = !rows.length
  }
  if (marksBox) {
    marksBox.addEventListener('click', function (e) {
      var b = e.target.closest('button')
      if (!b) return
      if (b.hasAttribute('data-pf-seen')) {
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

  /* 最近更新：只摆最近两次，全部的在使用说明页 */
  var news = doc.getElementById('today-news')
  var log = (S.changelog && S.changelog.list) || []
  if (news && log.length) {
    news.innerHTML = '<h2 id="tn-title">最近更新</h2><div class="tn-list">' +
      log.slice(0, 2).map(function (e) {
        return '<div class="tn-day"><time datetime="' + esc(e.date) + '">' + +e.date.slice(5, 7) + ' 月 ' + (+e.date.slice(8)) + ' 日</time>' +
          '<div class="tn-items">' + e.items.map(function (t) { return '<p>' + esc(t) + '</p>' }).join('') + '</div></div>'
      }).join('') +
      '</div><p class="tn-more"><a href="help.html#changelog">全部更新记录</a></p>'
    news.hidden = false
  }

  /* 第一次登录的三步引导 */
  var intro = doc.getElementById('today-intro')
  var INTRO_KEY = 'sumsum:today:intro:v1'
  var introSeen = true
  try { introSeen = !!root.localStorage.getItem(INTRO_KEY) } catch (e) { /* 存不了就别弹 */ }
  if (intro && !introSeen) {
    intro.hidden = false
    intro.addEventListener('click', function (e) {
      if (e.target.closest('[data-intro-help]')) return /* help.js 负责跳到使用说明页 */
      if (!e.target.closest('[data-intro-close]')) return
      intro.hidden = true
      try { root.localStorage.setItem(INTRO_KEY, '1') } catch (err) { /* 下次再关 */ }
    })
  }

  /* 完工标记：上面任何一步抛错都到不了这里；HTML 里的防护脚本据此判断并提示 */
  document.documentElement.setAttribute('data-sumsum-ready', '1')
})(window)
