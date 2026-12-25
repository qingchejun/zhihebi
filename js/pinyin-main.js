/**
 * 拼音板块：按全站骨架排（2026-11 改版）。
 *   中间 = 纸卷预览（pinyin-render.print，已定稿不改）；
 *   右边 = 今日 / 课程 / 历史 三个页签（专题 2026-12-25 并进 25 课）。
 *     闪卡（2026-11-28）：知识点闪卡，一张卡一个知识点，对折卡一页 6 张或 4 张；按课挑卡（本课 + 该练了 + 复习），
 *           只读拼音进度、不打分。数据 js/pinyin-cards.js，挑卡和纸样 js/pinyin-flash.js。免费版能印第 1、2 课。
 *     今日：为什么练这个 → 打分状态（打分统一在顶栏「打分」抽屉里，js/rate-drawer.js，与扫码打分页同一个组件）→
 *           家长教学卡、孩子视图 → 字号；
 *     课程：目录，每课标状态（没练过 / 今天该练、几号再练 / 已掌握），点一项中间出该项纸卷；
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
  const C = S.pinyinCourse /* 25 课（2026-12-25） */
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
    courseCatalog()
  }

  /* 讲解视频（2026-12-25）：右栏一个小窗，「放大播放」铺满屏幕，和奥数页一个样子（css/video.css、js/video-player.js）。
     分段的课一段一条，默认放和这张纸对应的那一段；?v=哪一条&t=第几秒 是打分错了跳过来的 */
  const PV = S.pinyinVideos
  /* 视频放在哪张纸旁边 */
  function watchAt(l) { return { paper: l.pages ? 'first' : l.fen ? 'quiz' : 'sheet' } }
  function videoHTML(l) {
    const films = PV.of(l.n)
    if (!films.length) return ''
    const want = films.find(v => v.id === query.get('v')) || films.find(v => v.page === (sheet.plan.stage === 'first' ? sheet.plan.page || 0 : 0)) || films[0]
    const VP = S.videoPlayer
    const [m, sec] = want.dur.split(':').map(Number)
    return '<section class="group" id="py-video" data-v="' + want.id + '"><div class="row-between"><div class="group-title">讲解视频</div><span class="lbl">' + m + ' 分 ' + sec + ' 秒</span></div>' +
      (films.length > 1 ? '<div class="py-actions">' + films.map((v, i) => '<a class="btn btn-sm' + (v === want ? ' btn-primary' : '') + '" href="' + href({ ke: l.n, ...watchAt(l), page: v.page, v: v.id }) + '">第 ' + (i + 1) + ' 段 ' + R.latin(v.name) + '</a>').join('') + '</div>' : '') +
      '<div class="video-box" id="video-box"><div class="video-top"><span>第 ' + l.n + ' 课 · ' + R.latin(want.name) + ' · 讲解视频</span><button type="button" class="btn" data-big="0">收起（Esc）</button></div>' +
      '<video controls preload="metadata" playsinline poster="' + want.poster + '" src="' + want.src + '"></video>' + VP.chaptersHTML(want.chapters) + VP.rateHTML() +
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
    if (query.get('v')) now.scrollIntoView({ block: 'nearest' })
  }
  doc.addEventListener('keydown', event => { if (event.key === 'Escape') setBig(false) })

  /* 新课目录：四部分 25 课。做好的课给两张纸，没做好的只列名字 */
  function courseCatalog() {
    const c = C.course(data.sheets, data.marks, P.addDays(today, 1))
    const done = c.lessons.filter(l => l.passed).length
    sumEl.textContent = '课程 · 共 ' + C.LAST + ' 课'
    host.innerHTML = '<section class="group"><div class="group-title">学到哪了</div>' +
      '<dl class="py-stats"><div><dt>过了</dt><dd>' + done + '</dd></div><div><dt>还没过</dt><dd>' + (C.LAST - done) + '</dd></div><div><dt>待考的错题</dt><dd>' + c.open.length + '</dd></div></dl></section>' +
      '<section class="group"><div class="group-title">怎么选</div><p class="hint"><b>没学过</b>：做「第一次学」，一个字母一个字母来。</p>' +
      '<p class="hint"><b>学过一点</b>：直接做「已经学过」。最上面 6 题是小测，全对这课就过了。</p>' +
      '<p class="hint"><b>第 8 课起</b>：先印「小测」，全对就过；错在哪组，就印哪组的纸。</p>' +
      '<p class="hint"><b>第 14 课起</b>：一课一张练习纸，错 2 题以内就过。</p>' +
      '<p class="hint">不想挑，就每天印「今日」那张，会自己往下走。</p></section>'
    catalogPage('拼音课程', '从 a o e 学到直接读短文、查字典、打字，一共 25 课。',
      C.PARTS.map(part => {
        const list = C.NAMES.map((name, i) => ({ n: i + 1, name })).filter(x => x.n >= part.from && x.n <= part.to)
        return '<h3 class="py-part">' + part.name + '</h3>' + (part.from > C.LAST
          ? '<p class="py-soon">' + list.map(x => x.n + ' ' + R.latin(x.name)).join('　') + '</p>'
          : '<ol class="py-lesson-grid">' + list.map(x => {
            const l = C.LESSONS[x.n - 1]
            const name = l.fen || l.du ? l.name : l.pages.flat().map(p => p.letters).join('　')
            const papers = l.du
              ? '<a class="btn btn-sm btn-primary" href="' + href({ ke: x.n, paper: 'sheet' }) + '">练习纸</a>'
              : l.fen
              ? '<a class="btn btn-sm btn-primary" href="' + href({ ke: x.n, paper: 'quiz' }) + '">小测</a>' +
                l.groups.map(g => '<a class="btn btn-sm" href="' + href({ ke: x.n, paper: 'group', g: g.key }) + '">' + R.latin(g.name) + '</a>').join('')
              : l.pages.map((_, i) => '<a class="btn btn-sm" href="' + href({ ke: x.n, paper: 'first', page: i }) + '">第一次学' + (l.pages.length > 1 ? ' ' + (i + 1) : '') + '</a>').join('') +
                '<a class="btn btn-sm btn-primary" href="' + href({ ke: x.n, paper: 'known' }) + '">已经学过</a>'
            const st = C.stateText(c, x.n)
            const films = PV.of(x.n)
            const watch = films.map((v, i) => '<a class="btn btn-sm" href="' + href({ ke: x.n, ...watchAt(l), page: v.page, v: v.id }) + '">▶ 视频' + (films.length > 1 ? ' ' + (i + 1) : '') + '</a>').join('')
            const lock = pyFree && !l.free ? '<small>会员</small>' : ''
            return '<li class="py-card"><h3><span class="py-lesson-no">' + x.n + '</span><span class="py-lesson-name">' + R.latin(name) + '</span>' + lock +
              (pyFree ? '' : '<span class="py-state is-' + st.cls + '">' + st.text + '</span>') + '</h3><div class="py-papers">' +
              watch + papers + '</div></li>'
          }).join('') + '</ol>')
      }).join(''))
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
  /* 第 14 课起一题就是一整个，不拆成一个个音；句子、短文给家长看汉字，认得快 */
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
        '<p class="hint">' + (!l.pages ? '<a href="' + href({ view: 'lessons' }) + '">回目录挑别的' + (l.du ? '课' : '组') + '</a>' : now.stage === 'first' ? '学过了？<a href="' + href({ ke: l.n, paper: 'known' }) + '">做「已经学过」</a>' : '没学过？<a href="' + href({ ke: l.n, paper: 'first', page: 0 }) + '">先做「第一次学」</a>') + '</p></section>' : '') +
      (reads.length ? '<section class="group"><div class="group-title">孩子视图<span class="sub">大字，在屏幕上读</span></div><div class="py-hear">' +
        reads.map(g => '<button type="button" class="btn btn-sm" data-kid="' + esc(g.id) + '">' + esc(g.label) + '</button>').join('') + '</div></section>' : '')
  }
  /* 读的秒数（第 14～19 课）：两遍各用几秒，只和自己上一次比。存在这张卷的 _sec 里，跟打分一起同步 */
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
      (a.segs.length ? '<p>看视频里这一小段：' + a.segs.map(g => '<a href="' + href({ ke: g.lesson, ...watchAt(C.LESSONS[g.lesson - 1]), page: g.page, v: g.id, t: g.at }) + '">' + R.latin(g.label) + '</a>').join('、') + '</p>'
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
    sumEl.textContent = [sheet.title, isNew(sheet) ? sheet.groups.reduce((n, g) => n + g.items.length, 0) + ' 题' : normal.length + ' 组', resultOf(sheet) || '没打分', '卷号 ' + sheet.id].join(' · ')
  }

  function render() {
    if (!sheet) return
    const size = sizeOf()
    summary()
    const fresh = isNew(sheet)
    const keys = fresh ? '' : R.answers(sheet.groups)
    const back = tab !== 'today' && !query.has('sheet')
      ? '<a class="link-btn py-back" href="pinyin.html?view=lessons">‹ 回课程目录</a>'
      : tab === 'history' ? '<a class="link-btn py-back" href="pinyin.html?view=history">‹ 回历史卷</a>' : ''
    const done = rated(sheet)
    let after = ''
    if (done) {
      const next = C.daily(P.addDays(today, 1), data.sheets, data.marks, { free: pyFree })
      after = (fresh ? adviceHTML() : '') + '<div class="py-next"><span>下次建议</span><b>' + (next ? esc(next.title) : '休息一天') + '</b>' +
        '<p>' + (next ? esc(next.reason) : '今天刚练过，也没有到期的错题，明天歇一天。') + '</p></div>'
    }

    keepVideo(() => { host.innerHTML =
      '<section class="group py-why">' + back +
        '<h2 class="py-title">' + esc(sheet.title) + '</h2>' +
        '<p class="py-reason"><span>为什么练这个</span>' + esc(sheet.reason) + '</p>' +
        '<p class="py-meta">' + esc(md(sheet.date)) + ' · 卷号 <b>' + esc(sheet.id) + '</b></p>' +
        (sheet.plan && !pyFree ? '<p class="py-meta">' + esc(C.progressText(data.sheets, data.marks, P.addDays(today, 1))) + '</p>' : '') +
      '</section>' + (fresh ? videoHTML(C.LESSONS[sheet.plan.lesson - 1]) : '') +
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
    if (mode === 'daily' && !focus) return C.daily(today, data.sheets, data.marks, { id, free: pyFree })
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

  /* 闪卡只有认拼音那 7 课 */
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
    let k = q.get('k') || String(Math.min(CARD_LESSONS.length, (pyFree ? null : C.course(data.sheets, data.marks, P.addDays(today, 1)).lessons.find(l => !l.passed))?.n || 1))
    if (k !== 'all' && !(Number(k) >= 1 && Number(k) <= CARD_LESSONS.length)) k = '1'
    const all = k === 'all'
    const n = Number(k)
    const free = FL && !FL.isFull()
    const locked = free && (all || n > 2)
    const picked = all ? CARDS.map(card => ({ card, why: 'all' })) : F.pick(CARDS, n, state, today, per)
    const pages = Math.ceil(picked.length / per)
    const lessonLabel = all ? '全套' : '第 ' + n + ' 课 ' + CARD_LESSONS[n - 1].label

    sumEl.textContent = '闪卡 · ' + (all ? '全套 ' + CARDS.length + ' 张 · ' + pages + ' 页' : lessonLabel + ' · ' + picked.length + ' 张')
    const options = CARD_LESSONS.map((l, i) =>
      '<option value="' + (i + 1) + '"' + (k === String(i + 1) ? ' selected' : '') + '>第 ' + (i + 1) + ' 课　' + esc(l.label) +
      (free && i + 1 > 2 ? '（会员）' : '') + '</option>').join('') +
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
      paper.innerHTML = FL.html('拼音闪卡第 3 课以后是会员功能', '免费版可以印第 1、2 课的闪卡试一试；会员 7 课 38 张全有，还会按孩子的进度把该练的卡放进来。')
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

  /* 免费版（2026-11-27）：今日卷和历史照常；课程前两课也开放；第 3 课以后是会员功能（7 天体验期里算会员） */
  const FL = S.fullLock
    /* 课程：?ke=第几课&paper=first|known&page=第几张。老的 ?lesson=k03 链接转到现在含它的那课 */
  const oldLesson = query.has('lesson') ? D.lessons.findIndex(l => l.id === query.get('lesson') || l.directions.includes(query.get('focus'))) + 1 : 0
  const ke = Number(query.get('ke')) || (oldLesson ? C.LESSONS.find(l => l.old && l.old.includes(oldLesson)).n : 0)
  const picked = ke >= 1 && ke <= C.LAST ? { n: Math.floor(ke), kind: C.LESSONS[Math.floor(ke) - 1].du ? 'paper' : C.LESSONS[Math.floor(ke) - 1].fen ? (query.get('paper') === 'group' ? 'group' : 'quiz') : query.get('paper') === 'first' ? 'first' : 'known' } : null
  if (picked && picked.kind === 'group') picked.page = (C.groupOf(picked.n, query.get('g')) || C.LESSONS[picked.n - 1].groups[0]).key
  else if (picked) picked.page = picked.kind === 'first' ? Math.max(0, Math.min(C.LESSONS[picked.n - 1].pages.length - 1, Math.floor(Number(query.get('page')) || 0))) : 0
  const pyLocked = FL && !FL.isFull() && (tab === 'topics' || Boolean(picked && !C.LESSONS[picked.n - 1].free))
  if (pyLocked) {
    const lessonsTab = tab === 'lessons'
    sumEl.textContent = (lessonsTab ? '课程' : '专题') + ' · 会员'
    host.innerHTML = '<section class="group"><p class="hint">' + (lessonsTab
      ? '前两课免费，后面的课开通会员就能学。'
      : '老的专题都编进了课程，开通会员就能学。') +
      '</p><a class="btn btn-sm" href="pinyin.html">回今日卷</a></section>'
    paper.innerHTML = FL.html(lessonsTab ? '第 ' + picked.n + ' 课是会员功能' : '拼音专题是会员功能',
      lessonsTab ? '第 1、2 课一直免费，会员全部都能学，还能打分、自动安排错题。' : '老的专题都编进了课程，会员全部能学。')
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
  } else if (!sheet && ['history', 'topics', 'lessons'].includes(view)) {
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
  root.document.documentElement.setAttribute('data-sumsum-ready', '1')

  /* ---------- 交互 ---------- */

  host.addEventListener('change', event => {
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
      const next = C.daily(today, data.sheets.filter(entry => entry !== sheet), data.marks, { id: newId(), first: true })
      return replaceSheet(next)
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
    else if (['history', 'topics', 'lessons'].includes(view)) catalog()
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
