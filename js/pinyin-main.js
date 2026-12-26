/**
 * 拼音板块：按全站骨架排（2026-11 改版）。
 *   中间 = 纸卷预览（pinyin-render.print，已定稿不改）；
 *   右边 = 今日 / 课程 / 历史 三个页签（专题 2026-12-25 并进 25 课）。
 *     闪卡（2026-11-28）：知识点闪卡，一张卡一个知识点，对折卡一页 6 张或 4 张；按课挑卡（本课 + 该练了 + 复习），
 *           只读拼音进度、不打分。数据 js/pinyin-cards.js，挑卡和纸样 js/pinyin-flash.js。免费版能印第 1～3 课。
 *     今日：为什么练这个 → 打分状态（打分统一在顶栏「打分」抽屉里，js/rate-drawer.js，与扫码打分页同一个组件）→
 *           家长教学卡、孩子视图 → 字号；
 *     课程：左边的目录（2026-12-25 照奥数页排，31 课），点一课中间出这课的纸、右边是视频和「印哪张」；
 *     历史：出过的卷，卷号醒目，点开可以重印、在抽屉里补打分。
 * 网址决定看哪张卷（?sheet= / ?topic= / ?lesson=&focus= / ?view=），换卷就是换网址——刷新、收藏都还在原处。
 * 2026-11-27 打分改成一步：点了的记 miss，独立组没点的记 ok，选做组按 sheetsCore.pinyinResults 的规则
 * 记没做或 ok（不再分「提示了 / 读成了什么 / 声调错 / 停在哪题」）。pinyin:mark 存储格式不变，derive 照旧。
 */
;(async function (root) {
  'use strict'

  const S = root.SumSum
  const P = S.pinyin
  const D = S.pinyinData
  const DB = S.pinyinStorage
  const R = S.pinyinRender
  const C = S.pinyinCourse /* 31 课（2026-12-25） */
  const doc = root.document
  const esc = R.escape
  const host = doc.getElementById('pinyin-view')
  const paper = doc.getElementById('preview')
  const sumEl = doc.getElementById('work-sum')
  const printButton = doc.getElementById('btn-print')
  const kid = doc.getElementById('py-kid')
  const query = new URLSearchParams(root.location.search)
  const today = P.dateKey()
  /* 语文知识点页（yuwen-zhishi.html，2026-11-28）是本页生成的，<html data-view="cards"> 固定显示闪卡 */
  const view = doc.documentElement.getAttribute('data-view') || query.get('view')
  let storage
  /* 多孩子：读当前孩子的记录（js/store.js asStorage），写入照旧走 S.store */
  try { storage = S.store.asStorage() } catch (error) { /* Practice is still available. */ }

  // Give a signed-in browser a chance to load the original paper before generating a local one.
  let timeout
  await Promise.race([
    S.accountUI.initialSync,
    new Promise(resolve => { timeout = root.setTimeout(resolve, 1500) })
  ])
  root.clearTimeout(timeout)
  const data = DB.read(storage)
  let sheet = data.sheets.find(entry => entry.id === query.get('sheet'))
  let group
  let picked = null /* 课程里打开的是哪一课、哪张纸 */

  /* ---------- 页签：哪一个亮 ---------- */

  const tab = view === 'cards' ? 'cards'
    : query.has('topic') ? 'topics'
    : view === 'lessons' || view === 'topics' || query.has('lesson') || query.has('ke') ? 'lessons'
      : view === 'history' || query.has('sheet') ? 'history' : 'today'
  doc.querySelectorAll('#py-tabs [data-tab]').forEach(a => {
    const on = a.dataset.tab === tab
    a.classList.toggle('active', on)
    if (on) a.setAttribute('aria-current', 'page')
  })

  const ICON = {
    paper: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.5h7l4 4V20.5H7z"/><path d="M14 3.5V7.5h4M9.5 12h6M9.5 15.5h6"/></svg>',
    rest: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M8.5 13.5c.9 1.3 2.1 2 3.5 2s2.6-.7 3.5-2M9 9.5h.01M15 9.5h.01"/></svg>'
  }

  function emptyPaper(title, text) {
    paper.innerHTML = '<div class="empty py-empty">' + ICON.paper + '<b>' + title + '</b><p>' + text + '</p></div>'
    paper.style.zoom = ''
    printButton.disabled = true
  }

  function href(params) {
    return 'pinyin.html?' + esc(new URLSearchParams(params).toString())
  }

  function md(date) {
    const [, m, d] = date.split('-')
    return Number(m) + '/' + Number(d)
  }

  /* ---------- 目录：课程 / 历史 ---------- */

  /* 2026-11 二次改版：目录放在中间的大区域（原来全挤在右侧窄栏、中间一片空白），
     右栏只留概况和怎么选。纸卷区没有纸时打印按钮不可用。 */
  function catalogPage(title, lead, body) {
    printButton.disabled = true
    paper.innerHTML = '<div class="py-catalog"><header class="py-cat-head"><h2>' + title + '</h2><p>' + lead + '</p></header>' + body + '</div>'
    paper.style.zoom = ''
  }

  function catalog() {
    if (view === 'history') {
      sumEl.textContent = '历史卷 · 共 ' + data.sheets.length + ' 张'
      host.innerHTML = '<section class="group"><div class="group-title">按卷号找</div>' +
        '<p class="hint">输入纸上右上角印的卷号，比如 1121-K7QM。</p>' +
        '<input class="input" type="search" id="py-find" placeholder="卷号" autocomplete="off" spellcheck="false"></section>'
      if (!data.sheets.length) {
        catalogPage('出过的卷', '每打印一张都会记在这里，可以按卷号找回来补打分。',
          '<div class="empty">' + ICON.paper + '<b>还没有出过卷</b><p>到「今日」打印第一张。</p>' +
          '<a class="btn btn-sm btn-primary" href="pinyin.html">去今日</a></div>')
        return
      }
      const rows = data.sheets.slice().sort((a, b) => b.date.localeCompare(a.date)).map(entry => {
        const result = resultOf(entry)
        return '<tr data-id="' + esc(entry.id.toUpperCase()) + '"><td>' + esc(md(entry.date)) + '</td>' +
          '<td><span class="py-hist-no">' + esc(entry.id) + '</span></td>' +
          '<td><a href="' + href({ sheet: entry.id }) + '">' + esc(entry.title) + '</a></td>' +
          '<td>' + (entry.mode === 'topic' ? '专题' : entry.mode === 'lesson' ? '课程' : '每日') + '</td>' +
          '<td><span class="py-hist-prog' + (result ? ' is-done' : '') + '">' + (result || '没打分') + '</span></td>' +
          '<td class="py-td-act"><a class="btn btn-sm" href="' + href({ sheet: entry.id }) + '">打开</a></td></tr>'
      }).join('')
      catalogPage('出过的卷', '点开一张，中间显示那张卷的原样，可以重印，也可以点顶栏「打分」补打。',
        '<table class="py-table"><thead><tr><th>日期</th><th>卷号</th><th>内容</th><th>类型</th><th>打分</th><th></th></tr></thead>' +
        '<tbody>' + rows + '</tbody></table><p class="py-none" hidden>没有找到这个卷号。</p>')
      const find = doc.getElementById('py-find')
      find.addEventListener('input', () => {
        const q = find.value.trim().toUpperCase().replace(/\s/g, '')
        let shown = 0
        paper.querySelectorAll('.py-table tbody tr').forEach(tr => {
          const on = !q || tr.dataset.id.includes(q)
          tr.hidden = !on
          if (on) shown++
        })
        paper.querySelector('.py-none').hidden = shown > 0
      })
      return
    }
  }

  /* 讲解视频（2026-12-25）：右栏一个小窗，「放大播放」铺满屏幕，和奥数页一个样子（css/video.css、js/video-player.js）。
     一课一条；?t=第几秒 是打分错了跳过来的 */
  const PV = S.pinyinVideos
  /* 点一课先出哪张纸：没学过的出「第一次学」，学过一点的出「已经学过」；分清楚先小测；后面的一课一张 */
  function paperOf(l, state) {
    return { paper: !l.pages ? l.fen ? 'quiz' : 'sheet' : state && (state.learned || state.passed || state.stage) && state.stage !== 'first' ? 'known' : 'first' }
  }
  function videoHTML(l) {
    const v = PV.of(l.n)
    if (!v) return ''
    const VP = S.videoPlayer
    const [m, sec] = v.dur.split(':').map(Number)
    return '<section class="group" id="py-video" data-v="' + v.id + '"><div class="row-between"><div class="group-title">讲解视频</div><span class="lbl">' + m + ' 分 ' + sec + ' 秒 · 只在屏幕播放</span></div>' +
      '<div class="video-box" id="video-box"><div class="video-top"><span>第 ' + l.n + ' 课 · ' + R.latin(l.label) + ' · 讲解视频</span><button type="button" class="btn" data-big="0">收起（Esc）</button></div>' +
      '<video controls preload="metadata" playsinline poster="' + v.poster + '" src="' + v.src + '"></video>' + VP.chaptersHTML(v.chapters) + VP.rateHTML() +
      '<p class="video-foot">视频只在屏幕上播放，不会打印。</p></div><button type="button" class="btn btn-sm" data-big="1">放大播放（给孩子看）</button></section>'
  }
  function setBig(on) {
    const box = doc.getElementById('video-box')
    if (box) box.classList.toggle('is-big', on)
    doc.body.classList.toggle('video-big', on)
  }
  /* 右栏每次重画都会换掉 <video>：正在放的那个留着，换回原处，进度不丢 */
  function keepVideo(draw) {
    const old = doc.getElementById('py-video')
    draw()
    const now = doc.getElementById('py-video')
    if (!now) return
    if (old && old.dataset.v === now.dataset.v) return now.replaceWith(old)
    const video = now.querySelector('video')
    S.videoPlayer.attachChapters(now)
    S.videoPlayer.attachRate(now)
    if (S.videoLog && root.__SUMSUM_PLAN) S.videoLog.attach(video, now.dataset.v)
    const t = Number(query.get('t'))
    if (t > 0) video.addEventListener('loadedmetadata', () => { video.currentTime = t }, { once: true })
    if (t > 0) now.scrollIntoView({ block: 'nearest' })
  }
  doc.addEventListener('keydown', event => { if (event.key === 'Escape') setBig(false) })

  /* ---------- 左边的课程目录：和奥数页一个样子（css/topic-nav.css） ---------- */

  const CAM = '<svg class="cam" viewBox="0 0 24 24" aria-label="有讲解视频"><rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3z"/></svg>'
  const LOCK = '<svg class="lock" viewBox="0 0 24 24" aria-label="会员"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"/></svg>'
  const FOLD = '<svg class="fold" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>'
  const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>'
  const no = n => String(n).padStart(2, '0')
  const nav = doc.getElementById('py-nav')
  const partOpen = {}
  function renderNav() {
    if (!nav) return
    const c = C.course(data.sheets, data.marks, P.addDays(today, 1), data.know)
    /* 中间是哪一课：课程、历史里打开的卷，今日这张的那一课 */
    const cur = picked ? [picked.n] : sheet && isNew(sheet) && !mixed(sheet) ? [sheet.plan.lesson].concat(sheet.plan.also || []) : []
    const todo = c.lessons.find(l => !l.learned)
    const at = cur[0] || (todo ? todo.n : 1)
    const done = c.lessons.filter(l => l.learned).length
    const link = n => href({ ke: n, ...paperOf(C.LESSONS[n - 1], pyFree ? null : c.lessons[n - 1]) })
    doc.getElementById('topic-list').innerHTML = C.PARTS.map((part, i) => {
      const rows = C.LESSONS.filter(l => l.n >= part.from && l.n <= part.to)
      const open = partOpen[i] !== undefined ? partOpen[i] : at >= part.from && at <= part.to
      return '<button type="button" class="tp-fold" data-part="' + i + '" aria-expanded="' + open + '" aria-controls="py-g' + i + '">' + FOLD + '<span class="nm">' + part.name + '</span>' +
        '<span class="n">' + (pyFree ? rows.length + ' 课' : rows.filter(l => c.lessons[l.n - 1].learned).length + ' / ' + rows.length) + '</span></button>' +
        '<div class="tp-group" id="py-g' + i + '"' + (open ? '' : ' hidden') + '>' + rows.map(l => {
          const st = C.stateText(c, l.n)
          const shut = pyFree && !l.free
          return '<div class="tp' + (!pyFree && c.lessons[l.n - 1].learned ? ' done' : '') + (shut ? ' shut' : '') + (cur.includes(l.n) ? ' cur' : '') + '">' +
            (pyFree ? '<span class="tp-dot" aria-hidden="true">' + TICK + '</span>' : '<button type="button" class="tp-dot" data-learn="' + l.n + '" title="' + (c.lessons[l.n - 1].learned ? '取消「已学」标记' : '标为已学') + '" aria-label="第 ' + l.n + ' 课' + (c.lessons[l.n - 1].learned ? '，取消「已学」标记' : '，标为已学') + '" aria-pressed="' + c.lessons[l.n - 1].learned + '">' + TICK + '</button>') + '<a class="tp-name" href="' + link(l.n) + '"' + (cur[0] === l.n ? ' aria-current="true"' : '') + (pyFree ? '' : ' title="' + esc(st.text) + '"') + '>' +
            '<span class="no">' + no(l.n) + '</span><span class="nm">' + R.latin(l.label) + '</span>' + (PV.of(l.n) ? CAM : '') + (shut ? LOCK : '') + '</a></div>'
        }).join('') + '</div>'
    }).join('')
    doc.getElementById('nav-cur').innerHTML = cur.length ? '第 ' + no(cur[0]) + ' 课 ' + R.latin(C.LESSONS[cur[0] - 1].label) : '拼音课程'
    doc.getElementById('stage-sum').textContent = '一共 ' + C.LAST + ' 课' + (pyFree ? '' : '，学过 ' + done + ' 课')
    doc.getElementById('learned-bar').style.width = (pyFree ? 0 : done / C.LAST * 100) + '%'
    const next = doc.getElementById('py-next')
    next.hidden = pyFree || !todo || cur.includes(todo.n)
    if (!next.hidden) {
      next.href = link(todo.n).replace(/&amp;/g, '&')
      next.innerHTML = '接着学 → ' + no(todo.n) + ' ' + R.latin(C.LESSONS[todo.n - 1].label) + (PV.of(todo.n) ? '（有视频）' : '')
    }
  }
  if (nav) {
    const btn = doc.getElementById('btn-nav')
    btn.addEventListener('click', () => {
      const on = nav.classList.toggle('open')
      btn.setAttribute('aria-expanded', String(on))
      btn.textContent = on ? '收起' : '换课'
      const now = on && nav.querySelector('.tp.cur')
      if (now) now.scrollIntoView({ block: 'nearest' })
    })
    nav.addEventListener('click', event => {
      const dot = event.target.closest('[data-learn]')
      if (dot) {
        const n = dot.dataset.learn
        learnt([Number(n)], dot.getAttribute('aria-pressed') !== 'true', today)
        nav.querySelector('[data-learn="' + n + '"]')?.focus()
        return
      }
      const b = event.target.closest('[data-part]')
      if (!b) return
      const on = b.getAttribute('aria-expanded') !== 'true'
      partOpen[b.dataset.part] = on
      b.setAttribute('aria-expanded', String(on))
      doc.getElementById('py-g' + b.dataset.part).hidden = !on
    })
  }
  /* 这一课印哪张 */
  function papersHTML(l) {
    const on = sheet.plan
    const btn = (label, params, cur) => '<a class="btn btn-sm' + (cur ? ' btn-primary' : '') + '" href="' + href({ ke: l.n, ...params }) + '"' + (cur ? ' aria-current="true"' : '') + '>' + label + '</a>'
    if (l.du) return ''
    return '<section class="group"><div class="group-title">印哪张</div><div class="py-actions">' + (l.fen
      ? btn('小测', { paper: 'quiz' }, on.stage === 'quiz') + l.groups.map(g => btn(R.latin(g.name), { paper: 'group', g: g.key }, on.group === g.key)).join('')
      : btn('第一次学', { paper: 'first' }, on.stage === 'first') + btn('已经学过', { paper: 'known' }, on.stage === 'known')) + '</div>' +
      '<p class="hint">' + (l.fen ? '先印「小测」，全对就过；错在哪组，就印哪组。' : '没学过，' + (PV.of(l.n) ? '看完视频' : '先') + '印「第一次学」；学过一点，直接印「已经学过」。') + '</p></section>'
  }

  /* ---------- 打分 ---------- */

  function marksOf(entry) {
    return data.marks[entry.id] ||= Object.create(null)
  }

  /* ---------- 打分（rate.js）：这张卷换成打分卡要的样子 ---------- */

  const KIND = { check: '换题再试', observe: '试一试' }
  const WHEN = { check: '卡住时才做', observe: '' } /* 试一试 2026-12-08 起印了就算做了 */

  function groupName(entry, g) {
    const normalIdx = entry.groups.filter(x => x.phase !== 'check').indexOf(g)
    const label = g.label.replace(/^(复习|试一试) · /, '')
    return g.phase === 'check' || g.phase === 'observe' ? KIND[g.phase] + ' · ' + label : '第 ' + (normalIdx + 1) + ' 组 · ' + label
  }

  /* units / items 与印在纸上的一致；check 组记下它跟着哪一组（卡住才做） */
  const isNew = entry => Boolean(entry && entry.plan && entry.plan.v === 2)
  /* 综合卷（keep 是 2026-12-26 前的叫法）：不属于哪一课 */
  const mixed = entry => ['mix', 'keep'].includes(entry.plan && entry.plan.stage)
  /* 第 20 课起一题就是一整个，不拆成一个个音；句子、短文给家长看汉字，认得快 */
  function rateLabel(it) {
    if (!(it.lesson >= C.DU)) return it.text
    if (it.t === 'story' || it.t === 'ruby') return '《' + it.name + '》读整篇'
    if (it.t === 'sent' || it.t === 'riddle' || it.t === 'sq') return it.han
    if (it.t === 'wlink' || it.t === 'abl') return '连线'
    if (it.t === 'odd') return it.all.join('、')
    return it.text.replace(/ /g, '\u00a0')
  }
  function rateShape(entry) {
    if (isNew(entry)) {
      const quiz = entry.groups.find(g => g.role === 'quiz')
      return {
        units: entry.groups.map(g => ({ key: g.id, label: g.label, phase: g.phase, parent: g.phase === 'check' && quiz ? quiz.id : null, when: g.phase === 'check' ? '小测没全对才做' : '' })),
        items: entry.groups.flatMap(g => g.items.map(it => ({ key: it.id, label: rateLabel(it), unit: g.id })))
      }
    }
    return {
      units: entry.groups.map(g => {
        const card = entry.cards.find(c => c.group === g.id)
        return { key: g.id, label: groupName(entry, g), phase: g.phase || 'independent', parent: card?.startsAt || null, when: WHEN[g.phase] || '' }
      }),
      items: entry.groups.flatMap(g => g.items.map(it => ({ key: it.id, label: it.text, unit: g.id })))
    }
  }


  /* 打过分没有：这张卷上有任何一题记过结果（提交会给每题都写上） */
  function rated(entry) {
    return Object.keys(marksOf(entry)).some(k => k !== SEC)
  }
  function stuckKeys(entry) {
    const marks = marksOf(entry)
    return Object.keys(marks).filter(k => ['hint', 'miss'].includes(marks[k]?.result))
  }


  /* 教学卡：每组一行（孩子视图 + 卡住时看的教学卡），这一组有卡住的题就默认展开 */
  function teachHTML() {
    const stuck = new Set(stuckKeys(sheet))
    const lessonCard = sheet.mode === 'lesson' ? sheet.cards[0] : null
    return sheet.groups.map(g => {
      const card = lessonCard && g === sheet.groups[0] ? lessonCard
        : !lessonCard ? sheet.cards.find(entry => entry.group === g.id || entry.startsAt === g.id) : null
      const open = Boolean(lessonCard && card) || g.items.some(it => stuck.has(it.id))
      return '<div class="py-teach-row"><div class="py-teach-head"><b>' + R.latin(groupName(sheet, g)) + '</b>' +
        '<button type="button" class="btn btn-sm" data-kid="' + esc(g.id) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="11.5" rx="2"/><path d="M9 20h6M12 16.5V20"/></svg>孩子视图</button></div>' +
        (card ? '<details class="py-teach"' + (open ? ' open' : '') + '><summary><span>家长教学卡 · ' + R.latin(card.label) + '</span>' +
          '<small>' + (open && !lessonCard ? '卡住了，先讲再换题' : '卡住时再看') + '</small></summary>' +
          '<div class="py-teach-body">' + R.teaching(card) + '</div></details>' : '') +
        '</div>'
    }).join('')
  }

  /* 新课的右栏：听力（点一下就念）、孩子视图、换一张 */
  const READ = ['letter', 'row', 'syl', 'whole', 'word', 'mix', 'trace', 'tone4', 'join', 'pair', 'frow', 'srow', 'twist',
    'arc', 'quick', 'mid', 'zheng', 'zpair', 'zword', 'dword', 'soft', 'erhua', 'sent', 'riddle', 'story']
  function audioKey(s) {
    return C.audioKey(s)
  }
  let player
  function hear(key) {
    player = player || new root.Audio()
    player.src = '/img/pinyin/audio/' + key + '.mp3'
    player.play().catch(() => {})
  }
  function newTools() {
    const says = sheet.groups.flatMap(g => g.items).filter(it => it.say || it.aud)
    const reads = sheet.groups.filter(g => g.items.some(it => READ.includes(it.t)))
    const now = sheet.plan
    const l = C.LESSONS[now.lesson - 1]
    const course = sheet.mode === 'lesson'
    const canFirst = !pyFree && !course && now.stage === 'start' && l.pages && !rated(sheet)
    return timeHTML(l) + (says.length ? '<section class="group"><div class="group-title">' + (says.some(it => it.say) ? '听力' : '示范') + '<span class="sub">点一下念一遍</span></div><div class="py-hear">' +
        says.map(it => '<button type="button" class="btn btn-sm" data-hear="' + (it.aud || audioKey(it.ans)) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9.5v5h3.5L13 18.5v-13L8.5 9.5zM16 9a4.2 4.2 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/></svg>第 ' + esc(it.id) + ' 题</button>').join('') + '</div></section>' : '') +
      (canFirst ? '<section class="group"><div class="row-between"><span class="lbl">这一课一点没学过？</span><button type="button" class="btn btn-sm" data-act="first">没学过，从头学</button></div></section>' : '') +
      (course ? '<section class="group"><div class="row-between"><span class="lbl">再练一遍</span><button type="button" class="btn btn-sm" data-act="another">换一张新题</button></div>' +
        '</section>' : '') +
      (reads.length ? '<section class="group"><div class="group-title">孩子视图<span class="sub">大字，在屏幕上读</span></div><div class="py-hear">' +
        reads.map(g => '<button type="button" class="btn btn-sm" data-kid="' + esc(g.id) + '">' + esc(g.label) + '</button>').join('') + '</div></section>' : '')
  }
  /* 读的秒数（第 20～25 课）：两遍各用几秒，只和自己上一次比。存在这张卷的 _sec 里，跟打分一起同步 */
  const SEC = '_sec'
  function secOf(entry) { const m = marksOf(entry)[SEC]; return m && Array.isArray(m.sec) ? m.sec : [] }
  function timeHTML(l) {
    if (!l.time || pyFree) return ''
    const sec = secOf(sheet)
    const prev = data.sheets.filter(e => e !== sheet && isNew(e) && e.plan.lesson === l.n && (l.days ? (e.plan.page || 0) === (sheet.plan.page || 0) : true) && e.mode === sheet.mode && secOf(e).some(Boolean) && (e.date < sheet.date || (e.date === sheet.date && e.id !== sheet.id)))
      .sort((a, b) => b.date.localeCompare(a.date))[0]
    const best = a => Math.min(...a.filter(Boolean))
    const gap = prev && sec.some(Boolean) ? best(secOf(prev)) - best(sec) : null
    return '<section class="group py-sec"><div class="group-title">读了几秒<span class="sub">读两遍，只和自己比</span></div><div class="py-sec-row">' + [0, 1].map(i =>
      '<label>第' + (i ? '二' : '一') + '遍<input class="input" type="number" min="1" max="999" inputmode="numeric" data-sec="' + i + '" value="' + (sec[i] || '') + '">秒</label>').join('') + '</div>' +
      (prev ? '<p class="hint">上一次（' + md(prev.date) + '）最快 ' + best(secOf(prev)) + ' 秒' + (gap === null ? '' : gap > 0 ? '，这次快了 ' + gap + ' 秒' : gap < 0 ? '，这次多用了 ' + -gap + ' 秒，读准更要紧' : '，这次一样快') + '。</p>' : '') + '</section>'
  }
  /* 打完分：错在哪一类、错了哪些，视频里对应的那一小段 */
  function adviceHTML() {
    const a = C.advice(sheet, data.marks)
    if (!a.cats.length) return ''
    return '<div class="py-next"><span>错在哪</span><b>' + a.cats.map(c => esc(c.name) + ' ' + c.n + ' 题').join(' · ') + '</b>' +
      (a.segs.length ? '<p>看视频里这一小段：' + a.segs.map(g => '<a href="' + href({ ke: g.lesson, ...paperOf(C.LESSONS[g.lesson - 1]), t: g.at }) + '">' + R.latin(g.label) + '</a>').join('、') + '</p>'
        : '<p>照「给家长」那页的「错了怎么办」讲一讲，明天换题再考。</p>') + '</div>'
  }

  function sizeOf() {
    const setting = S.store.get(DB.SETTINGS)
    return [26, 32, 40].includes(setting?.size) ? setting.size : 32
  }

  function resultOf(entry) {
    if (!rated(entry)) return ''
    const n = stuckKeys(entry).length
    return n ? '卡住 ' + n + ' 题' : '全对'
  }

  function summary() {
    const normal = sheet.groups.filter(g => g.phase !== 'check')
    sumEl.textContent = [tab === 'lessons' && nav ? '' : sheet.title, isNew(sheet) ? sheet.groups.reduce((n, g) => n + g.items.length, 0) + ' 题' : normal.length + ' 组', resultOf(sheet) || '没打分', '卷号 ' + sheet.id].filter(Boolean).join(' · ')
  }

  function render() {
    if (!sheet) return
    const size = sizeOf()
    summary()
    const fresh = isNew(sheet)
    const keys = fresh ? '' : R.answers(sheet.groups)
    const course = tab === 'lessons'
    const back = tab === 'history' ? '<a class="link-btn py-back" href="pinyin.html?view=history">‹ 回历史卷</a>' : ''
    const done = rated(sheet)
    let after = ''
    if (done) {
      const next = C.daily(P.addDays(today, 1), data.sheets, data.marks, { free: pyFree, know: data.know })
      after = (fresh ? adviceHTML() : '') + '<div class="py-next"><span>下次建议</span><b>' + (next ? esc(next.title) : '休息一天') + '</b>' +
        '<p>' + (next ? esc(next.reason) : '今天刚练过，也没有到期的错题，明天歇一天。') + '</p></div>'
    }

    const film = fresh && !mixed(sheet) ? videoHTML(C.lessonFor(sheet)) : ''
    const tip = course || tab !== 'today' || !fresh || pyFree ? '' : pickHTML()
    const why = '<section class="group py-why">' + back +
        (course ? '' : '<h2 class="py-title">' + R.latin(sheet.title) + '</h2>') +
        '<p class="py-reason"><span>' + (course ? '这张纸' : '为什么练这个') + '</span>' + esc(sheet.reason) + '</p>' +
        '<p class="py-meta">' + esc(md(sheet.date)) + ' · 卷号 <b>' + esc(sheet.id) + '</b></p>' +
        (sheet.plan && !pyFree ? '<p class="py-meta">' + esc(C.progressText(data.sheets, data.marks, P.addDays(today, 1), data.know)) + '</p>' : '') +
      '</section>'
    const head = doc.getElementById('py-head')
    if (head && course) head.innerHTML = '第 ' + no(sheet.plan.lesson) + ' 课 · ' + R.latin(C.LESSONS[sheet.plan.lesson - 1].label)
    renderNav()
    /* 课程里打开的：视频、印哪张放最前面，和奥数页一样；今日那张先说为什么练 */
    keepVideo(() => { host.innerHTML = (course ? film + papersHTML(C.LESSONS[sheet.plan.lesson - 1]) + why : why + tip + film) +
      '<section class="group py-rate" id="py-rate"><div class="group-title">这张卷<span class="sub">' +
        (done ? '已打分：' + esc(resultOf(sheet)) : '还没打分') + '</span></div>' +
        (done ? '' : pyFree
          ? '<p class="hint">免费版每天按顺序出一课。<a href="/huiyuan">会员</a>可以打分：点出错的，后面会换题再考，两次都对才算会。</p>'
          : '<p class="hint">孩子做完，点顶栏「打分」：全对选「全对」，卡住的题点出来，再提交。手机扫纸角的二维码也行。</p>') +
        (keys ? '<details class="py-keys"><summary>答案</summary><p>' + keys + '</p></details>' : '') +
        after +
      '</section>' +
      (fresh ? newTools() : '<section class="group" style="--pinyin-size:' + size + 'px"><div class="group-title">上课用<span class="sub">孩子视图、卡住时的教学卡</span></div>' +
        teachHTML() + '</section>') +
      (fresh ? '' : '<section class="group"><div class="row-between"><span class="lbl">题目字号</span>' +
        '<div class="seg-ctl py-size" role="group" aria-label="题目字号">' + [26, 32, 40].map(v =>
          '<button type="button" data-size="' + v + '" class="' + (v === size ? 'on' : '') + '">' + v + '</button>').join('') +
        '</div></div></section>') })
    printButton.disabled = false
  }

  function renderPaper() {
    paper.innerHTML = isNew(sheet) ? S.pinyinPaper.sheets(sheet).join('') : R.print(sheet)
    /* 扫码打分：纸记录带上分组和每题，手机打分页直接画同一张打分卡（rate.js） */
    if (S.sheets) {
      S.sheets.use({
        module: 'pinyin',
        title: '拼音练习 · ' + sheet.title.replace(/　/g, ' '),
        idParts: sheet.id,
        ...rateShape(sheet),
        ref: { sheetId: sheet.id, date: sheet.date }
      })
    }
    if (S.shell && S.shell.fit) S.shell.fit()
  }

  function showKid(on) {
    if (!on) {
      kid.hidden = true
      doc.body.style.overflow = ''
      return
    }
    kid.innerHTML = '<div class="py-kid-bar"><span>' + esc(group.label) + '</span>' +
      '<button type="button" class="btn" data-action="adult-view">返回</button></div>' +
      '<ol class="py-kid-items">' + group.items.filter(it => !isNew(sheet) || READ.includes(it.t)).map(it => '<li><span class="pinyin-text">' + esc(it.text) + '</span></li>').join('') + '</ol>'
    kid.hidden = false
    doc.body.style.overflow = 'hidden'
    kid.querySelector('button').focus()
  }

  /* 免费版（2026-11-29）：不能打分。每日卷按顺序一天一课往后走（C.daily 的 free） */
  const pyFree = root.__SUMSUM_PLAN === 'free' /* 中间层写进网页的账号版本：页面一开就有 */

  /* 每日一张走 pinyin-course 的 daily；课程里点的走 lessonSheet；专题照旧 makeSheet */
  function create(focus, mode) {
    const id = P.makeId(today, new Set(data.sheets.map(entry => entry.id)))
    if (mode === 'daily' && !focus) return C.daily(today, data.sheets, data.marks, { id, free: pyFree, know: data.know })
    return P.makeSheet(today, P.derive(data.sheets, data.marks, today), { focus, id, mode })
  }

  /* ---------- 闪卡（2026-11-28） ---------- */

  const CARD_PREF = 'sumsum:pinyin:cards:v1'
  const WHY = { lesson: '本课', due: '该练了', review: '复习', all: '' }

  /* 二年级语文闪卡（2026-12-01，js/yuwen-cards.js）：课本跟孩子档案，二年级起默认统编二上 / 二下；网址 ?b= 可以改 */
  const YC = S.yuwenCards
  function cardBook() {
    const q = new URLSearchParams(root.location.search)
    const b = q.get('b')
    if (b === 'py' || (YC && YC.BOOKS[b])) return b
    if (q.has('k')) return 'py' /* 拼音闪卡的老网址（?k=第几课）照旧是拼音 */
    const kid = S.profile && S.store && S.profile.get(S.store)
    return kid && kid.grade >= 2 && YC ? 'rj2' + (kid.term === 'b' ? 'b' : 'a') : 'py'
  }
  function bookSelect(book) {
    if (!YC) return ''
    const opts = [['py', '一年级上册 · 拼音']].concat(Object.keys(YC.BOOKS).map(id => [id, YC.BOOKS[id].name.replace('统编版', '')]))
    return '<label class="field"><span>课本</span><select class="input" id="pfc-b">' +
      opts.map(o => '<option value="' + o[0] + '"' + (o[0] === book ? ' selected' : '') + '>' + esc(o[1]) + '</option>').join('') + '</select></label>'
  }

  function ywCardsView(book) {
    const F = S.pinyinFlash
    const pref = (S.store && S.store.get(CARD_PREF)) || {}
    const q = new URLSearchParams(root.location.search)
    const size = (q.get('size') || pref.size) === 'l' ? 'l' : 'm'
    const per = size === 'l' ? 4 : 6
    const B = YC.BOOKS[book]
    let k = q.get('u') || String((pref.unit && pref.unit[book]) || 1)
    if (k !== 'all' && !(Number(k) >= 1 && Number(k) <= 8)) k = '1'
    const all = k === 'all'
    const n = Number(k)
    const free = FL && !FL.isFull()
    const locked = free && (all || n > 1)
    const picked = all ? YC.bookCards(book).map(c => ({ card: YC.resolve(c), why: 'all' })) : YC.pick(book, n, today, per)
    const pages = Math.ceil(picked.length / per)
    const label = B.short + ' · ' + (all ? '全套' : YC.UNITS[n])
    const total = YC.bookCards(book).length

    sumEl.textContent = '闪卡 · ' + label + ' · ' + picked.length + ' 张' + (pages > 1 ? ' · ' + pages + ' 页' : '')
    const options = YC.UNITS.slice(1).map((u, i) => {
      const c = YC.unitCards(book, i + 1).length
      return '<option value="' + (i + 1) + '"' + (k === String(i + 1) ? ' selected' : '') + '>' + u + '（' + c + ' 张）' + (free && i > 0 ? '（会员）' : '') + '</option>'
    }).join('') + '<option value="all"' + (all ? ' selected' : '') + '>这一册全套 ' + total + ' 张' + (free ? '（会员）' : '') + '</option>'
    const why = { unit: '本单元', review: '复习', all: '' }
    host.innerHTML =
      '<section class="group"><div class="group-title">语文闪卡</div>' +
        '<p class="hint">一张卡一个知识点：语文园地里的识字、字词句、书写提示、日积月累，还有课文里的古诗。正面是题，背面是答案和要记住的。剪下对折就能用，不用打分。</p>' +
        bookSelect(book) +
        '<label class="field"><span>学到哪个单元</span><select class="input" id="pfc-u">' + options + '</select></label>' +
        '<p class="hint">这个单元的卡排前面，不够一页用前面单元的卡补满' + (book === 'rj2b' ? '（也复习上册）' : '') + '。</p>' +
        '<div class="field"><span>大小</span><div class="seg-ctl" role="group" aria-label="闪卡大小">' +
          '<button type="button" data-pfc-size="m" class="' + (size === 'm' ? 'on' : '') + '">一页 6 张</button>' +
          '<button type="button" data-pfc-size="l" class="' + (size === 'l' ? 'on' : '') + '">一页 4 张大卡</button></div></div>' +
      '</section>' +
      (locked ? '' : '<section class="group"><div class="group-title">这' + (pages > 1 ? ' ' + pages + ' 页' : '一页') + '的卡</div><ol class="pfc-list">' +
        picked.map(x => '<li><span>' + esc(YC.UNITS[x.card.unit] + ' · ' + x.card.title) + '</span>' +
          (why[x.why] ? '<em class="is-' + (x.why === 'unit' ? 'lesson' : x.why) + '">' + why[x.why] + '</em>' : '') + '</li>').join('') + '</ol></section>') +
      '<section class="group"><div class="group-title">怎么用</div><p class="hint">' + esc(F.HOW) +
        '打印时选「实际大小」或 100%，别选「适合页面」。</p></section>'

    printButton.querySelector('.txt').textContent = '打印闪卡'
    if (locked) {
      paper.innerHTML = FL.html('二年级语文闪卡第二单元以后是会员功能', '免费版可以印第一单元的闪卡试一试；会员上下册 ' + (YC.CARDS.length) + ' 张全有。')
      FL.bind(paper)
      paper.style.zoom = ''
      printButton.disabled = true
    } else {
      paper.innerHTML = F.sheets(picked.map(x => x.card), { size, title: '语文闪卡 · ' + label }).join('')
      printButton.disabled = false
      if (S.shell && S.shell.fit) S.shell.fit()
    }
  }

  /* 闪卡只有认拼音那 13 课 */
  const CARD_LESSONS = C.LESSONS.filter(l => l.pages)
  function cardsView() {
    const book = cardBook()
    if (book !== 'py') return ywCardsView(book)
    const F = S.pinyinFlash
    const CARDS = S.pinyinCards.CARDS
    const state = pyFree ? Object.create(null) : P.derive(data.sheets, data.marks, today) /* 免费版不按「该练了」挑卡 */
    const pref = (S.store && S.store.get(CARD_PREF)) || {}
    const q = new URLSearchParams(root.location.search)
    const size = (q.get('size') || pref.size) === 'l' ? 'l' : 'm'
    const per = size === 'l' ? 4 : 6
    let k = q.get('k') || String(Math.min(CARD_LESSONS.length, (pyFree ? null : C.course(data.sheets, data.marks, P.addDays(today, 1), data.know).lessons.find(l => !l.learned))?.n || 1))
    if (k !== 'all' && !(Number(k) >= 1 && Number(k) <= CARD_LESSONS.length)) k = '1'
    const all = k === 'all'
    const n = Number(k)
    const free = FL && !FL.isFull()
    const locked = free && (all || n > 3)
    const picked = all ? CARDS.map(card => ({ card, why: 'all' })) : F.pick(CARDS, n, state, today, per)
    const pages = Math.ceil(picked.length / per)
    const lessonLabel = all ? '全套' : '第 ' + n + ' 课 ' + CARD_LESSONS[n - 1].label

    sumEl.textContent = '闪卡 · ' + (all ? '全套 ' + CARDS.length + ' 张 · ' + pages + ' 页' : lessonLabel + ' · ' + picked.length + ' 张')
    const options = CARD_LESSONS.map((l, i) =>
      '<option value="' + (i + 1) + '"' + (k === String(i + 1) ? ' selected' : '') + '>第 ' + (i + 1) + ' 课　' + esc(l.label) +
      (free && i + 1 > 3 ? '（会员）' : '') + '</option>').join('') +
      '<option value="all"' + (all ? ' selected' : '') + '>全套 ' + CARDS.length + ' 张（' + Math.ceil(CARDS.length / per) + ' 页）' + (free ? '（会员）' : '') + '</option>'
    host.innerHTML =
      '<section class="group"><div class="group-title">拼音闪卡</div>' +
        '<p class="hint">一张卡一个知识点：正面是孩子要认、要读的，背面是答案、口诀、例词和易错。剪下对折就能用，不用打分。</p>' +
        bookSelect('py') +
        '<label class="field"><span>印哪一课</span><select class="input" id="pfc-k">' + options + '</select></label>' +
        '<p class="hint">按课印：这一课的卡排前面，再放前面课里「该练了」的，不够用前面的卡补满一页。</p>' +
        '<div class="field"><span>大小</span><div class="seg-ctl" role="group" aria-label="闪卡大小">' +
          '<button type="button" data-pfc-size="m" class="' + (size === 'm' ? 'on' : '') + '">一页 6 张</button>' +
          '<button type="button" data-pfc-size="l" class="' + (size === 'l' ? 'on' : '') + '">一页 4 张大卡</button></div></div>' +
      '</section>' +
      (locked ? '' : '<section class="group"><div class="group-title">这' + (pages > 1 ? ' ' + pages + ' 页' : '一页') + '的卡</div><ol class="pfc-list">' +
        picked.map(x => '<li><span>' + (x.card.lesson ? '第 ' + x.card.lesson + ' 课 · ' : '') + esc(x.card.title) + '</span>' +
          (WHY[x.why] ? '<em class="is-' + x.why + '">' + WHY[x.why] + '</em>' : '') + '</li>').join('') + '</ol></section>') +
      '<section class="group"><div class="group-title">怎么用</div><p class="hint">' + esc(F.HOW) +
        '打印时选「实际大小」或 100%，别选「适合页面」。</p></section>'

    printButton.querySelector('.txt').textContent = '打印闪卡'
    if (locked) {
      paper.innerHTML = FL.html('拼音闪卡第 4 课以后是会员功能', '免费版可以印第 1～3 课的闪卡试一试；会员 13 课 38 张全有，还会按孩子的进度把该练的卡放进来。')
      FL.bind(paper)
      paper.style.zoom = ''
      printButton.disabled = true
    } else {
      paper.innerHTML = F.sheets(picked.map(x => x.card), { size, title: '拼音闪卡 · ' + lessonLabel }).join('')
      printButton.disabled = false
      if (S.shell && S.shell.fit) S.shell.fit()
    }
  }

  function cardsGo(change) {
    const q = new URLSearchParams(root.location.search)
    Object.entries(change).forEach(([key, v]) => q.set(key, v))
    root.history.replaceState(null, '', root.location.pathname + '?' + q.toString())
    cardsView()
  }

  if (tab === 'cards') {
    host.addEventListener('change', event => {
      if (event.target.id === 'pfc-k') cardsGo({ k: event.target.value })
      if (event.target.id === 'pfc-b') cardsGo({ b: event.target.value })
      if (event.target.id === 'pfc-u') {
        const book = cardBook()
        if (event.target.value !== 'all') {
          const pref = S.store.get(CARD_PREF) || {}
          S.store.set(CARD_PREF, Object.assign({}, pref, { unit: Object.assign({}, pref.unit, { [book]: Number(event.target.value) }) }))
        }
        cardsGo({ u: event.target.value })
      }
    })
    host.addEventListener('click', event => {
      const b = event.target.closest('[data-pfc-size]')
      if (!b) return
      S.store.set(CARD_PREF, Object.assign({}, S.store.get(CARD_PREF) || {}, { size: b.dataset.pfcSize }))
      cardsGo({ size: b.dataset.pfcSize })
    })
  }

  /* ---------- 开场：按网址挑卷 ---------- */

  /* 免费版（2026-11-27）：今日卷和历史照常；课程前三课也开放；第 4 课以后是会员功能（7 天体验期里算会员） */
  const FL = S.fullLock
    /* 课程：?ke=第几课&paper=first|known&page=第几张。老的 ?lesson=k03 链接转到现在含它的那课 */
  const oldLesson = query.has('lesson') ? D.lessons.findIndex(l => l.id === query.get('lesson') || l.directions.includes(query.get('focus'))) + 1 : 0
  let ke = Number(query.get('ke')) || (oldLesson ? C.LESSONS.find(l => l.old && l.old.includes(oldLesson)).n : 0)
  let landed = null
  if (!ke && !sheet && ['lessons', 'topics'].includes(view) && nav) {
    /* 点「课程」没指定哪一课：直接打开接着学的那一课，和奥数页一样 */
    const c = C.course(data.sheets, data.marks, P.addDays(today, 1), data.know)
    const todo = pyFree ? null : c.lessons.find(l => !l.learned)
    ke = todo ? todo.n : 1
    landed = paperOf(C.LESSONS[ke - 1], pyFree ? null : c.lessons[ke - 1]).paper
  }
  picked = ke >= 1 && ke <= C.LAST ? { n: Math.floor(ke), kind: C.LESSONS[Math.floor(ke) - 1].du ? 'paper' : C.LESSONS[Math.floor(ke) - 1].fen ? (query.get('paper') === 'group' ? 'group' : 'quiz') : (landed || query.get('paper')) === 'first' ? 'first' : 'known' } : null
  if (picked && picked.kind === 'group') picked.page = (C.groupOf(picked.n, query.get('g')) || C.LESSONS[picked.n - 1].groups[0]).key
  else if (picked) picked.page = picked.kind === 'first' ? Math.max(0, Math.min(C.LESSONS[picked.n - 1].pages.length - 1, Math.floor(Number(query.get('page')) || 0))) : 0
  const pyLocked = FL && !FL.isFull() && (tab === 'topics' || Boolean(picked && !C.LESSONS[picked.n - 1].free))
  if (pyLocked) {
    const lessonsTab = tab === 'lessons'
    sumEl.textContent = (lessonsTab ? '课程' : '专题') + ' · 会员'
    host.innerHTML = '<section class="group"><p class="hint">' + (lessonsTab
      ? '前三课免费，后面的课开通会员就能学。'
      : '老的专题都编进了课程，开通会员就能学。') +
      '</p><a class="btn btn-sm" href="pinyin.html">回今日卷</a></section>'
    paper.innerHTML = FL.html(lessonsTab ? '第 ' + picked.n + ' 课是会员功能' : '拼音专题是会员功能',
      lessonsTab ? '第 1～3 课一直免费，会员全部都能学，还能打分、自动安排错题。' : '老的专题都编进了课程，会员全部能学。')
    FL.bind(paper)
    paper.style.zoom = ''
    printButton.disabled = true
  } else if (tab === 'cards') {
    cardsView()
  } else if (query.has('sheet') && !sheet) {
    host.innerHTML = '<section class="group"><div class="empty">' + ICON.paper + '<b>这台设备上没有这张卷</b>' +
      '<p>卷可能出在另一台设备上。登录同一个账号等它同步过来，或者导入包含这张卷的备份。</p>' +
      '<a class="btn btn-sm" href="pinyin.html?view=history">回历史卷</a></div></section>'
    emptyPaper('找不到卷号 ' + esc(query.get('sheet')), '换一台设备出的卷，要先同步过来。')
  } else if (!sheet && view === 'history') {
    catalog()
  } else {
    if (!sheet) {
      const focus = query.get('topic')
      if (picked) {
        sheet = data.sheets.find(entry => entry.date === today && entry.mode === 'lesson' && isNew(entry) && !rated(entry) &&
          entry.plan.lesson === picked.n && entry.plan.stage === picked.kind && (entry.plan.group || entry.plan.page || 0) === picked.page) || courseSheet()
      } else if (D.directions[focus] && !D.directions[focus].course) {
        sheet = data.sheets.find(entry => entry.date === today && entry.mode === 'topic' && entry.focus === focus) ||
          create(focus, 'topic')
      } else {
        sheet = DB.current(data, today) ||
          create(undefined, 'daily')
      }
      /* 目录一点就换课：翻过去没打印、没打分的课程卷收掉，历史里不堆一串 */
      if (picked && !S.store.embed) data.sheets.filter(entry => entry.mode === 'lesson' && isNew(entry) && entry !== sheet && !Object.keys(marksOf(entry)).length && !recordsOf(entry).length).forEach(entry => {
        S.store.set('sumsum:pinyin:sheet:v1:' + entry.date + ':' + entry.id, null)
        data.sheets.splice(data.sheets.indexOf(entry), 1)
      })
      if (sheet && !data.sheets.includes(sheet)) {
        DB.saveSheet(sheet)
        data.sheets.push(sheet)
      }
    }
    if (sheet) {
      renderPaper()
      render()
      /* 老链接带 #mark（原来从打分页跳过来打分）：直接打开打分抽屉 */
      if (root.location.hash === '#mark' && S.rateDrawer) root.setTimeout(() => S.rateDrawer.open(), 0)
    } else {
      sumEl.textContent = '今天歇一天'
      host.innerHTML = '<section class="group"><div class="empty">' + ICON.rest + '<b>今天可以休息</b>' +
        '<p>前 ' + C.LAST + ' 课都学完了，昨天刚练过，也没有到期的错题。想多练，到「课程」挑一课。</p>' +
        '<a class="btn btn-sm btn-primary" href="pinyin.html?view=lessons">去课程</a></div></section>'
      emptyPaper('今天没有新卷', '到课程里挑一课，纸卷会出现在这里。')
    }
  }
  /* ---------- 今天练综合题还是学新课、学到哪了、提醒（2026-12-26） ---------- */

  function courseNow() { return C.course(data.sheets, data.marks, P.addDays(today, 1), data.know) }
  function touched(entry) { return rated(entry) || recordsOf(entry).length > 0 }
  function pickHTML() {
    const c = courseNow()
    const learned = c.lessons.filter(l => l.learned).length
    if (!learned && !data.know.asked) {
      return '<section class="group" id="py-ask"><div class="group-title">拼音学到哪了</div><p class="hint">选到哪课，前面的都算学过，每天就出综合题。选错了，左边目录点圆点能改。</p>' +
        '<label class="field"><span>学到</span><select class="input" id="py-upto"><option value="">请选择</option><option value="0">还没学</option>' +
        C.LESSONS.filter(l => l.pages).map(l => '<option value="' + l.n + '">' + (l.n === 13 ? '13 课字母都学完了' : '第 ' + l.n + ' 课 ' + esc(l.label)) + '</option>').join('') + '</select></label></section>'
    }
    if (learned < C.MIX_FROM && !mixed(sheet)) return ''
    const todo = c.lessons.find(l => !l.learned)
    const isMix = mixed(sheet)
    const now = isMix ? todo : C.LESSONS[sheet.plan.lesson - 1]
    const done = touched(sheet)
    const btn = (act, on, label) => '<button type="button" class="btn btn-sm' + (on ? ' btn-primary' : '') + '" data-act="' + act + '" aria-pressed="' + on + '">' + label + '</button>'
    const r = C.remind(P.addDays(today, 1), data.sheets, data.marks, data.know)
    const link = r && href({ ke: r.lesson, ...paperOf(C.LESSONS[r.lesson - 1], c.lessons[r.lesson - 1]) })
    return '<section class="group" id="py-pick"><div class="group-title">今天练什么<span class="sub">只管今天</span></div><div class="py-actions">' +
        (isMix || !done ? btn('mix', isMix, '综合题') : '') + (now ? btn('new', !isMix, '学新课：第 ' + now.n + ' 课') : '') + '</div>' +
        '<p class="hint">' + (isMix ? done ? '这张已经打印了，点「学新课」会另外出一张。' : '新课做完打了分，会自动加进综合题。' : '明天回到综合题。') + '</p></section>' +
      (r ? '<section class="group" id="py-remind"><p class="hint">' + esc(r.text) + '</p><a class="btn btn-sm" href="' + link + '">去第 ' + r.lesson + ' 课' + (PV.of(r.lesson) ? '（有视频）' : '') + '</a></section>' : '')
  }
  /* 标已学、取消。今天那张没打印、没打分，就照新的范围重出；打印过的不动 */
  function learnt(list, on, date) {
    const know = DB.read(S.store.asStorage()).know /* 别的设备可能刚同步进来，先重读再改 */
    list.forEach(n => {
      delete know[on ? 'off' : 'on'][n]
      know[on ? 'on' : 'off'][n] = on ? date : today
    })
    know.asked = 1
    DB.saveKnow(know)
    data.know = know
    const old = DB.current(data, today)
    if (old && old === sheet && !touched(old)) {
      const next = C.daily(today, data.sheets.filter(entry => entry !== old), data.marks, { id: newId(), know })
      if (next) return replaceSheet(next)
    } else if (old && old !== sheet && !touched(old)) {
      S.store.set('sumsum:pinyin:sheet:v1:' + old.date + ':' + old.id, null)
      data.sheets.splice(data.sheets.indexOf(old), 1)
    }
    if (sheet) render()
    else renderNav()
  }
  function newId() { return P.makeId(today, new Set(data.sheets.map(entry => entry.id))) }
  function courseSheet() {
    const id = newId()
    return C.lessonSheet(today, picked.n, picked.kind, picked.page, { id, seed: id })
  }
  function recordsOf(entry) {
    return S.sheetsCore.records(S.store).filter(r => r.module === 'pinyin' && r.ref?.sheetId === entry.id && !r.done && !r.skipped)
  }
  /* 换上新的一张：没打印过的旧卷收回去，打印过的那张纸标成「不用打了」 */
  function replaceSheet(next) {
    if (!rated(sheet)) {
      recordsOf(sheet).forEach(r => S.store.set(S.sheetsCore.keyOf(r.id), { ...r, skipped: true }))
      S.store.set('sumsum:pinyin:sheet:v1:' + sheet.date + ':' + sheet.id, null)
      data.sheets.splice(data.sheets.indexOf(sheet), 1)
    }
    DB.saveSheet(next)
    data.sheets.push(next)
    sheet = next
    renderPaper()
    render()
  }

  /* 藏在今天页里出题（js/today.js）时给它用的两个动作。一天只有一张：换掉的旧卷存成空
     （同步只会覆盖、不会删），打印过的那张纸标成「不用打了」 */
  if (S.store.embed) {
    const throwAway = entry => {
      S.store.set('sumsum:pinyin:sheet:v1:' + entry.date + ':' + entry.id, null)
      data.sheets.splice(data.sheets.indexOf(entry), 1)
    }
    S.embedAct = {
      regen() {
        if (!sheet || rated(sheet)) return
        const next = C.redraw(sheet, Date.now(), newId())
        recordsOf(sheet).forEach(r => S.store.set(S.sheetsCore.keyOf(r.id), { ...r, skipped: true }))
        throwAway(sheet)
        DB.saveSheet(next)
        data.sheets.push(next)
        sheet = next
        renderPaper()
      },
      drop() {
        if (sheet && !rated(sheet) && !recordsOf(sheet).length) throwAway(sheet)
      }
    }
  }
  if (!sheet) renderNav()
  root.document.documentElement.setAttribute('data-sumsum-ready', '1')

  /* ---------- 交互 ---------- */

  host.addEventListener('change', event => {
    if (event.target.id === 'py-upto' && event.target.value !== '') {
      const n = Number(event.target.value)
      return learnt(Array.from({ length: n }, (_, i) => i + 1), true, '')
    }
    const box = event.target.closest('[data-sec]')
    if (!box || !sheet) return
    const sec = [0, 1].map(i => { const n = Math.round(Number(host.querySelector('[data-sec="' + i + '"]').value)); return n > 0 && n < 1000 ? n : null })
    marksOf(sheet)[SEC] = DB.saveMark(sheet, SEC, { result: 'unpracticed', sec })
    render()
  })
  host.addEventListener('click', event => {
    const button = event.target.closest('button')
    if (!button || !sheet) return
    if (button.dataset.big) return setBig(button.dataset.big === '1')
    if (button.dataset.size) {
      S.store.set(DB.SETTINGS, { size: Number(button.dataset.size) })
      render()
      return
    }
    if (button.dataset.hear) return hear(button.dataset.hear)
    if (button.dataset.act === 'first') {
      const next = C.daily(today, data.sheets.filter(entry => entry !== sheet), data.marks, { id: newId(), want: 'new', first: true, know: data.know })
      return replaceSheet(next)
    }
    if (button.dataset.act === 'mix' || button.dataset.act === 'new') {
      if (button.getAttribute('aria-pressed') === 'true') return
      const todo = courseNow().lessons.find(l => !l.learned)
      if (touched(sheet)) { /* 打印过的不换：新课另开一张 */
        if (button.dataset.act === 'new' && todo) root.location.href = 'pinyin.html?' + new URLSearchParams({ ke: todo.n, ...paperOf(C.LESSONS[todo.n - 1], courseNow().lessons[todo.n - 1]) })
        else render()
        return
      }
      const next = C.daily(today, data.sheets.filter(entry => entry !== sheet), data.marks, { id: newId(), want: button.dataset.act, know: data.know })
      return next ? replaceSheet(next) : undefined
    }
    if (button.dataset.act === 'another') return replaceSheet(courseSheet())
    if (button.dataset.kid) {
      group = sheet.groups.find(entry => entry.id === button.dataset.kid)
      if (group) showKid(true)
      return
    }
  })

  /* 打分抽屉（js/rate-drawer.js）：拼音卷是固定的，没打印也能打分；老纸记录（11-27 前打印的，没记题目）
     按卷号从这台设备的卷里补上题目，照样能打 */
  if (S.rateDrawer) S.rateDrawer.allowUnprinted(() => true)
  if (S.markPanel) {
    S.markPanel.setEnrich(rec => {
      if (rec.module !== 'pinyin' || rec.items?.length || !rec.ref?.sheetId) return rec
      const entry = data.sheets.find(x => x.id === rec.ref.sheetId)
      return entry ? { ...rec, ...rateShape(entry), ref: { sheetId: entry.id, date: entry.date } } : rec
    })
  }
  /* 抽屉里提交了拼音的分：每题结果是抽屉写进存储的，这里重读一遍再画右栏和历史 */
  root.addEventListener('sumsum:rated', event => {
    if (event.detail?.module !== 'pinyin') return
    const fresh = DB.read(S.store.asStorage())
    for (const k of Object.keys(data.marks)) delete data.marks[k]
    Object.assign(data.marks, fresh.marks)
    if (sheet) render()
    else if (view === 'history') { catalog(); renderNav() }
    else renderNav()
  })

  kid.addEventListener('click', event => {
    if (event.target.closest('[data-action="adult-view"]')) showKid(false)
  })
  doc.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !kid.hidden) showKid(false)
  })

  // Wait for the pinyin font so the paper never prints in the fallback double-storey a/g.
  printButton.addEventListener('click', () => {
    if (!sheet && tab !== 'cards') return
    const ready = doc.fonts?.load ? doc.fonts.load('30pt "Pinyin Kids"', 'ɑ') : Promise.resolve()
    ready.catch(() => {}).then(() => root.print())
  })
  root.addEventListener('resize', function () { if (S.shell && S.shell.fit) S.shell.fit() })
})(window)
