/**
 * 错字集（v3）+ 每日登记：点选「没认出」的字，登记时一批结算。
 *
 * 2026-11 起全站统一语义：**点 = 没认出**，登记时**没点的算认出**。
 * 点了先不落库 —— 只进当天的「点选集」（picks:v1，切板块、刷新、重开都不丢），
 * 点「登记结果」才一批写进错字集（settleApply）。这修掉了两件老毛病：
 *   1) 打印后切走再回来，附页错字重抽（appendPick 只活在 JS 变量里）——现在选择与卷子都落库；
 *   2) 「错字集页点 = 认出、本周页点 = 不认识」两套相反的规则——现在只有一个方向。
 *
 * 登记当天可整卷撤销：settle 前把 marks/log/papers 快照进 undo:v1，undoSettle 整体还原。
 *
 * 【点击绝不触发重新渲染】的老规矩不变（见 shizi-main 的 refresh）：点字只改 class。
 */
(function (root) {
  'use strict'

  var doc = root.document

  function C() {
    return root.SumSum.shizi
  }

  var KEY = 'sumsum:shizi:wrong:v3'
  /* v2/v1 只用来第一次迁移，迁完留着不删：老备份文件里还是这些键 */
  var KEY_V2 = 'sumsum:shizi:wrong:v2'
  var KEY_V1 = 'sumsum:shizi:wrong:v1'
  var PICK_KEY = 'sumsum:shizi:picks:v1'
  var UNDO_KEY = 'sumsum:shizi:undo:v1'
  var PAPERS_KEY = 'sumsum:shizi:daily:v1'
  var PAPERS_MAX = 60
  var LOG_KEY = 'sumsum:shizi:log:v1'
  var LOG_MAX = 120

  function isObj(v) {
    return !!v && typeof v === 'object' && !Array.isArray(v)
  }

  function readJSON(k) {
    try {
      return JSON.parse(root.SumSum.store.getString(k))
    } catch (e) {
      return null
    }
  }

  function writeJSON(k, v) {
    try {
      root.SumSum.store.set(k, v)
    } catch (e) {
      /* 隐私模式下写入失败可忽略 */
    }
  }

  /* 本地日期。toISOString 是 UTC，北京时间早上 8 点前会算成前一天，所以自己拼。
     setToday 是测试钩子：浏览器实测「隔天」不必真等到明天。 */
  var todayFn = null
  function today() {
    if (todayFn) return todayFn()
    var d = new Date()
    var p = function (n) {
      return (n < 10 ? '0' : '') + n
    }
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate())
  }

  function setToday(fn) {
    todayFn = typeof fn === 'function' ? fn : null
  }

  /* ---------- 错字集（v3） ---------- */

  /* 老的 v2/v1 原样读回来（不清洗——清洗交给 migrateWrong） */
  function loadV2Raw() {
    var raw = readJSON(KEY_V2)
    if (isObj(raw)) return raw
    var old = readJSON(KEY_V1)
    if (Array.isArray(old)) {
      var map = {}
      old.forEach(function (ch) {
        if (typeof ch === 'string' && ch) map[ch] = { add: '' }
      })
      return map
    }
    return {}
  }

  /* v3：有就用（条目防线同 v2 时代），没有就把 v2/v1 迁进来。
     在集的字一律今天到期——一轮刚摸完底，从今天开始按新规则走。
     2026-11-18 换规：老阶梯攒到 k≥2 的在集字（新规则下早已够毕业）加载即毕业并落盘。 */
  function loadMarks() {
    var raw = readJSON(KEY)
    if (isObj(raw)) {
      var map = {}
      Object.keys(raw).forEach(function (ch) {
        var e = raw[ch]
        if (isObj(e) && (typeof e.add === 'string' || typeof e.out === 'string')) map[ch] = e
      })
      var fixed = C().normalizeWrong(map, today())
      if (JSON.stringify(fixed) !== JSON.stringify(map)) writeJSON(KEY, fixed)
      return fixed
    }
    var m = C().migrateWrong(loadV2Raw(), today())
    writeJSON(KEY, m)
    return m
  }

  var marks = loadMarks()

  function saveMarks() {
    writeJSON(KEY, marks)
  }

  /* ---------- 复习记录（键与格式都不变） ---------- */

  function loadLog() {
    var raw = readJSON(LOG_KEY)
    return Array.isArray(raw)
      ? raw.filter(function (r) {
          return isObj(r) && typeof r.d === 'string' && typeof r.seen === 'string'
        })
      : []
  }

  var log = loadLog()

  function saveLog() {
    writeJSON(LOG_KEY, log.slice(-LOG_MAX))
  }

  function todayLog() {
    var t = today()
    return log.length && log[log.length - 1].d === t ? log[log.length - 1] : null
  }

  /* ---------- 每日卷存储（Task 5 的面板从这里取） ---------- */

  function loadPapers() {
    var p = readJSON(PAPERS_KEY)
    return isObj(p) && Array.isArray(p.papers) ? p : { papers: [] }
  }

  var papers = loadPapers()

  /* 动存储之前先重读一遍：手机打的分会在这个页面开着时同步进本机存储，
     拿内存里的旧数据整份写回会把刚记的错字盖掉（2026-12-23）。存储读不了（隐私模式）就照旧用内存里的 */
  function reread() {
    var has = function (k) { return root.SumSum.store.getString(k) != null }
    if (has(KEY)) marks = loadMarks()
    if (has(LOG_KEY)) log = loadLog()
    if (has(PAPERS_KEY)) papers = loadPapers()
    if (has(PICK_KEY)) picks = loadPicks()
    if (has(UNDO_KEY)) undoSlot = readUndo()
  }

  /* 今天打过分没有。每日卷看卷子上记的打分日期 on（跟着卷子同步，别的设备也认得）；周卷、错字卷看撤销记录 */
  function ratedOn(t) {
    return !!(undoSlot && undoSlot.d === t) || papers.papers.some(function (p) { return p.on === t })
  }

  function savePapers() {
    writeJSON(PAPERS_KEY, { papers: papers.papers.slice(-PAPERS_MAX) })
  }

  function paperCount() {
    return papers.papers.length
  }

  function paperAt(i) {
    return papers.papers[i] || null
  }

  /*
   * 拿「该看的那张卷」：有未登记的就先登记它（哪怕是昨天的）；否则生成下一张。
   * 下一张的日期（2026-11-18 定的规矩：今晚登记的错字要出现在下一张卷上）：
   *   - 今天的卷登记完 → 预生成明天的。今晚错的字到期日正是明天，直接在卷上；
   *   - 同一天连考两张（当晚把明日卷提前考了）→ 再往后一天；
   *   - 今天只登记了周卷/错字卷（没出过每日卷）→ 也直接出明天的，
   *     别再出一张「今天到期」的加场卷把今晚的错字漏掉；
   *   - 全新的一天，或只是把往日的欠账卷结清 → 出今天的。
   * 一天一卷由「papers 只在生成时追加」保证；作废（discardPaper）是唯一的删法。
   */
  /* 最近一张同一字表的顺序卷记到哪了；从没出过就从头 */
  function lastSeq(before) {
    var book = C().currentBook()
    for (var i = (before == null ? papers.papers.length : before) - 1; i >= 0; i--) {
      var q = papers.papers[i]
      if (q && q.seq && q.book === book) return q.seq
    }
    return null
  }

  /* 免费版（2026-11-29）：不能打分、不按错字出卷。看中间层写进网页的账号版本（页面一开就有，不等 account.js / pay.js 加载） */
  function isFree() {
    return root.__SUMSUM_PLAN === 'free'
  }

  function ensurePaper() {
    reread()
    var t = today()
    var free = isFree()
    var last = papers.papers[papers.papers.length - 1] || null
    if (last && !last.settled) {
      /* 免费版登记不了：过了那天的卷就算翻篇（字的数据一律不动），新的一天出新卷 */
      if (!(free && last.d < t)) return last
      last.settled = true
      last.skipped = 'free'
      savePapers()
    }
    var nextD
    if (last && last.d >= t) nextD = C().addDays(last.d, 1)
    else if (undoSlot && undoSlot.d === t && undoSlot.kind === 'sheet') nextD = C().addDays(t, 1)
    else nextD = t
    /* 卷面日期可以跑到日历前面（同日连考两张后一直早一两天），但错字的到期日是按真实日期记的：
       组卷按「这张卷实际哪天考」看到期 —— 今天已经登记过就是明天，还没登记就是今天。
       不然昨晚认出的字提前复核、没认出的反被老积压挤掉（2026-11-26 站长实测） */
    var due = ratedOn(t) ? C().addDays(t, 1) : t
    /* 免费版不插错字：当作错字集是空的，只按字表出新字 */
    var b = C().buildDaily(free ? {} : marks, nextD > due ? due : nextD, null, lastSeq())
    var p = { d: nextD, chars: b.chars.join(''), wrong: b.wrong.join(''), settled: false }
    /* 人教版顺序模式：记下这张取到哪了，下一张从这里接着（作废 / 重排把这张删掉，就自然退回去） */
    if (b.seq) { p.book = C().currentBook(); p.seq = b.seq }
    papers.papers.push(p)
    savePapers()
    return p
  }

  /* 今天页要打的那张（2026-12-23）：今天打过分的、或今天打印过的就是今天的（打过分也不提前出明天的）。
     不能看卷面日期 d 是不是今天：同一天连考两张后 d 会一直比日历早一两天，
     写着今天日期的那张其实前天就考过了，会被当成今天的又打一遍。
     以前的卷没打分：打印过的留着等打分，没打印过的孩子没做，直接换成今天的。
     printed(卷, 日期)：这张卷有没有还没打分的纸记录；给了日期就只看那天打印的 */
  function todayPaper(printed) {
    reread()
    var t = today()
    function find(ok) {
      for (var i = papers.papers.length - 1; i >= 0; i--) {
        var p = papers.papers[i]
        if (p.d >= t && ok(p)) return p
      }
      return null
    }
    var mine = find(function (p) { return p.on === t }) || find(function (p) { return printed(p, t) })
    if (mine) return mine
    var last = papers.papers[papers.papers.length - 1]
    if (last && !last.settled && last.d < t && !printed(last)) discardPaper()
    return ensurePaper()
  }

  /* 重新生成还没打分的这一张：该复习的字留着，其余换新（shizi-core rebuildDaily）。打过分的返回 null */
  function regenPaper() {
    reread()
    var at = papers.papers.length - 1
    var last = papers.papers[at]
    if (!last || last.settled) return null
    var b = C().rebuildDaily(last, isFree() ? {} : marks, lastSeq(at))
    clearPicks(Array.from(last.chars))
    var next = Object.assign({}, last, { chars: b.chars.join('') })
    if (b.seq) next.seq = b.seq
    papers.papers[at] = next
    savePapers()
    return next
  }

  /* 作废最后一张未登记的卷：字的数据一律不动，当天可以重新生成一张 */
  function discardPaper() {
    reread()
    var last = papers.papers[papers.papers.length - 1]
    if (!last || last.settled) return false
    papers.papers.pop()
    clearPicks(Array.from(last.chars))
    savePapers()
    return true
  }

  /* ---------- 点选集：点了 = 没认出，只存当天 ---------- */

  function loadPicks() {
    var p = readJSON(PICK_KEY)
    return isObj(p) && typeof p.d === 'string' && typeof p.chars === 'string' ? p : { d: '', chars: '' }
  }

  var picks = loadPicks()
  /* 首载播种空点选集（wrong:v3 同款）：键先在，用户点选时才盖「现在」。
     不播的话首次点选就被播种语义盖成 mtime=1，两台设备各点过字永远打平、互不同步。 */
  if (readJSON(PICK_KEY) === null) savePicks()

  function savePicks() {
    writeJSON(PICK_KEY, picks)
  }

  function picked(ch) {
    return picks.d === today() && picks.chars.indexOf(ch) >= 0
  }

  /* 点一下切换选中/取消。登记前再点一下 = 撤回这一个 */
  function togglePick(ch) {
    if (!ch) return
    if (picks.d !== today()) picks = { d: today(), chars: '' }
    var i = picks.chars.indexOf(ch)
    if (i >= 0) picks.chars = picks.chars.slice(0, i) + picks.chars.slice(i + 1)
    else picks.chars += ch
    savePicks()
    fire()
  }

  /* 登记后只清掉这批字的选择；别的卷上点的还留着（那边登记时用） */
  function clearPicks(chs) {
    var drop = {}
    ;(chs || []).forEach(function (ch) {
      drop[ch] = true
    })
    picks.chars = Array.from(picks.chars)
      .filter(function (ch) {
        return !drop[ch]
      })
      .join('')
    savePicks()
  }

  function pickCount() {
    return picks.d === today() ? Array.from(picks.chars).length : 0
  }

  /* ---------- 查询 ---------- */

  function stateOfCh(ch) {
    return C().stateOf(marks[ch])
  }

  function has(ch) {
    return stateOfCh(ch) !== 'out'
  }

  function members() {
    return Object.keys(marks).filter(has)
  }

  function size() {
    return members().length
  }

  function countOf(ch) {
    return C().markCount(marks[ch])
  }

  /* 还差几次毕业（在集的字才有意义），格子右上角的数字 */
  function remainingOf(ch) {
    var e = marks[ch]
    if (!e || e.out) return 0
    return C().passesNeeded(C().markCount(e)) - (e.k || 0)
  }

  /* 其中只差一次认出就毕业的 */
  function onceCount() {
    return members().filter(function (ch) {
      return remainingOf(ch) === 1
    }).length
  }

  var REPEAT_MIN = 2
  function repeats() {
    var chars = C().sortByTable(
      Object.keys(marks).filter(function (ch) {
        return countOf(ch) >= REPEAT_MIN
      })
    )
    var rank = {}
    chars.forEach(function (ch, i) {
      rank[ch] = i
    })
    return chars
      .sort(function (a, b) {
        return countOf(b) - countOf(a) || rank[a] - rank[b]
      })
      .map(function (ch) {
        return { ch: ch, n: countOf(ch), on: has(ch) }
      })
  }

  function all() {
    return C().sortByTable(members())
  }

  /* 卷面上这些字里，哪些是旧错字（在集的） */
  function onSheet(chars) {
    var seen = {}
    return (chars || []).filter(function (ch) {
      if (seen[ch]) return false
      seen[ch] = true
      return has(ch)
    })
  }

  function pickedIn(chars) {
    var seen = {}
    return (chars || []).filter(function (ch) {
      if (seen[ch]) return false
      seen[ch] = true
      return picked(ch)
    })
  }

  function history() {
    return {
      stats: C().historyStats(marks),
      marks: marks, /* 只读：人教版按课统计要逐字看状态 */
      log: log.slice().reverse()
    }
  }

  /* ---------- 登记与撤销 ---------- */

  /* 撤销快照隔天作废：昨天的登记已经「落章」，再撤会跟今天的记录打架。
     只当没有，不删存储：删了再写会被 store 当成第一次写入（时间记 1），同步时输给云端昨天那条，
     别的设备就看不到今天这笔（2026-12-23） */
  function readUndo() {
    var u = readJSON(UNDO_KEY)
    return isObj(u) && u.d === today() ? u : null
  }
  var undoSlot = readUndo()

  function settle(chars, paper) {
    reread()
    var t = today()
    if (paper) {
      /* 重读过存储，按日期 + 字找回同一张卷 */
      var given = paper
      paper = papers.papers.filter(function (p) { return p.d === given.d && p.chars === given.chars }).pop() || given
    }
    var pickedMap = {}
    if (picks.d === t) {
      Array.from(picks.chars).forEach(function (ch) {
        pickedMap[ch] = true
      })
    }
    /* settleApply 是纯函数：先算出结果，判断这一笔是不是空操作 ——
       重复登记同一张卷（点选已吃掉、同日幂等全拦住）什么都不该改，
       更不能把撤销槽覆盖掉，否则「撤销登记」变成无声的无效按钮。 */
    var r = C().settleApply(marks, chars, pickedMap, t)
    var marksChanged = JSON.stringify(r.marks) !== JSON.stringify(marks)
    /* 考过的卷重新打印、今天又打一次分：也要记下今天，今天页靠 on 认 */
    var paperLocks = !!(paper && (!paper.settled || paper.on !== t))
    if (!marksChanged && !paperLocks) {
      fire()
      return
    }
    /* 整卷回滚的快照：marks、复习记录、每日卷、点选，四个一起拍。
       点选必须跟着还原 —— 撤销后重新登记，真错的字还得是「点了」的状态，
       不然会被记成认出。kind 记下这一笔是哪种卷，两个撤销按钮各撤各的。 */
    writeJSON(UNDO_KEY, {
      d: t,
      marks: marks,
      log: log,
      papers: papers,
      picks: picks,
      kind: paper ? 'daily' : 'sheet'
    })
    undoSlot = readJSON(UNDO_KEY)
    marks = r.marks
    if (r.seen.length) {
      var row = log.length && log[log.length - 1].d === t ? log[log.length - 1] : null
      if (!row) {
        row = { d: t, seen: '' }
        log.push(row)
      }
      r.seen.forEach(function (ch) {
        if (row.seen.indexOf(ch) < 0) row.seen += ch
      })
      C().refreshRow(row, marks, t)
    }
    if (paper) {
      paper.settled = true
      paper.on = t
      savePapers()
    }
    clearPicks(chars)
    saveMarks()
    saveLog()
    /* 明日卷已预生成、现在又标了新的错字（比如补登记了周卷）：那张还没考过，
       重排出一张把新错字带上。登记过的卷绝不重排——卷面变脸只发生在没考过的卷上。 */
    var lastPaper = papers.papers[papers.papers.length - 1]
    if (lastPaper && !lastPaper.settled && lastPaper.d > t) {
      papers.papers.pop()
      savePapers()
      ensurePaper()
    }
    fire()
  }

  function undoSettle() {
    reread()
    if (!undoSlot || undoSlot.d !== today()) return
    marks = isObj(undoSlot.marks) ? undoSlot.marks : {}
    log = Array.isArray(undoSlot.log) ? undoSlot.log : []
    if (isObj(undoSlot.papers)) {
      papers = undoSlot.papers
      savePapers()
    }
    if (isObj(undoSlot.picks)) {
      picks = undoSlot.picks
      savePicks()
    }
    saveMarks()
    saveLog()
    writeJSON(UNDO_KEY, null) /* 写空值，不删键：删除不会同步 */
    undoSlot = null
    fire()
  }

  /* kind 可选：'daily'（每日一卷那笔）/ 'sheet'（周卷、错字卷那笔）。
     同一天两笔登记只有最新一笔可撤，按钮按 kind 判断自己那笔还在不在。 */
  function canUndo(kind) {
    return !!undoSlot && undoSlot.d === today() && (!kind || undoSlot.kind === kind)
  }

  /* 「清空错字集」：在集的一律当作今天毕业（n 与 first 留着，历史统计不丢）。
     跟登记一样不可逆（面板上有 confirm 拦一道），点选集顺手全清，免得残留的选择
     把刚毕业的字又收回来。 */
  /* only：可选，只清这些字（人教版下只清课本里的字，某恩的错字留着） */
  function clear(only) {
    reread()
    var t = today()
    Object.keys(marks).forEach(function (ch) {
      var e = marks[ch]
      if (!e || e.out) return
      if (typeof only === 'function' && !only(ch)) return
      var o = { n: C().markCount(e), out: t }
      if (e.first) o.first = e.first
      marks[ch] = o
    })
    picks = { d: '', chars: '' }
    savePicks()
    saveMarks()
    fire()
  }

  /* 错题本「这个字不算错」（2026-11-29 第 3 期）：只让这一个字毕业，不碰当天的点选。
     返回原来那条（给「撤销」用），字不在集里返回 null */
  function dismiss(ch) {
    reread()
    var e = marks[ch]
    if (!e || e.out) return null
    var o = { n: C().markCount(e), out: today() }
    if (e.first) o.first = e.first
    marks[ch] = o
    saveMarks()
    fire()
    return e
  }

  /* 撤销「不算错」：把原来那条放回去 */
  function restore(ch, e) {
    if (!isObj(e)) return
    reread()
    marks[ch] = e
    saveMarks()
    fire()
  }

  /* 错字集全部条目（含毕业的墓碑），给错题本画表用；是拷贝，改了不影响 */
  function entries() {
    return JSON.parse(JSON.stringify(marks))
  }

  /* ---------- 屏幕投影 ---------- */

  var listeners = []

  function fire() {
    listeners.forEach(function (fn) {
      fn(size())
    })
  }

  function onChange(fn) {
    listeners.push(fn)
  }

  function paintCell(cell, ch, noPick) {
    var st = stateOfCh(ch)
    var n = countOf(ch)
    cell.classList.toggle('is-wrong', st !== 'out')
    cell.classList.toggle('is-once', st === 'once')
    /* 往期卷（只读锁）上不画今天的点选高亮：那是今天那张卷的状态，画到旧卷上只会误导 */
    cell.classList.toggle('is-pick', !noPick && picked(ch))
    if (n >= REPEAT_MIN) cell.dataset.n = n
    else delete cell.dataset.n
    var rem = remainingOf(ch)
    if (st !== 'out' && rem > 0) cell.dataset.k = rem
    else delete cell.dataset.k
  }

  function paint() {
    var preview = doc.getElementById('preview')
    var locked = !!preview && preview.dataset.locked === '1'
    var cells = doc.querySelectorAll('#preview .shizi-cell')
    for (var i = 0; i < cells.length; i++) paintCell(cells[i], cells[i].dataset.ch, locked)
  }

  function bind() {
    var preview = doc.getElementById('preview')
    if (!preview) return
    preview.addEventListener('click', function (ev) {
      if (preview.dataset.locked === '1') return // 往期卷只读
      var cell = ev.target.closest ? ev.target.closest('.shizi-cell') : null
      if (!cell || !preview.contains(cell)) return
      var ch = cell.dataset.ch
      if (!ch) return
      togglePick(ch)
      var same = preview.querySelectorAll('.shizi-cell[data-ch="' + ch.replace(/"/g, '\\"') + '"]')
      for (var i = 0; i < same.length; i++) paintCell(same[i], ch)
    })
  }

  root.SumSum = root.SumSum || {}
  root.SumSum.shiziMark = {
    bind: bind,
    paint: paint,
    onChange: onChange,
    setToday: setToday,
    today: today,
    has: has,
    size: size,
    countOf: countOf,
    onceCount: onceCount,
    remainingOf: remainingOf,
    repeats: repeats,
    all: all,
    onSheet: onSheet,
    pickedIn: pickedIn,
    picked: picked,
    pickCount: pickCount,
    togglePick: togglePick,
    clearPicks: clearPicks,
    settle: settle,
    undoSettle: undoSettle,
    canUndo: canUndo,
    clear: clear,
    dismiss: dismiss,
    restore: restore,
    entries: entries,
    todayLog: todayLog,
    history: history,
    weightOf: function (ch) {
      return C().reviewWeight(marks[ch])
    },
    reread: reread,
    ensurePaper: ensurePaper,
    todayPaper: todayPaper,
    regenPaper: regenPaper,
    lastSeq: lastSeq,
    discardPaper: discardPaper,
    paperAt: paperAt,
    paperCount: paperCount
  }
})(typeof window !== 'undefined' ? window : globalThis)
