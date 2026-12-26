/**
 * 孩子档案（2026-11-28 站长定）：年级、学期、各科课本版本设一次，口算、数学知识点、识字、写字都照这个出。
 *
 *   sumsum:profile:v1   { v: 1, cur: 0, kids: [{ grade: 1, term: 'a' | 'b', math: 'rj' | 'bsd' }] }
 *     kids 是数组、cur 指当前孩子：现在一个账号一个孩子，以后做多孩子切换不用改存储格式。
 *     语文全国统编，一年级五四制和六三制课本逐页相同（见 js/shizi-rj-data.js 文件头），所以不问。
 *   sumsum:progress-at:v1  { math: 时间戳, yuwen: 时间戳 }：家长最后一次改「学到哪」的时间，
 *     「今天」页据此提醒「数学还在第三单元吗？」（三周没动过）。
 *
 * 两层分开：课本版本一年才换一次 → 放档案；学到第几单元每周都变 → 留在各页面，一个学科共用一份
 * （数学：sumsum:kousuan:mode:v1 的 book / unit，口算「按教材」和数学知识点共用；语文：sumsum:shizi:v1 的 book / lesson / xieBook）。
 * 档案只是默认值：识字还能选某恩等课本外的字表；分享来的口算链接（?src=）照链接里的课本出。
 *
 * 老用户不弹框：本机口算已经在「按教材」出题的，按它推出档案直接存下（infer）。
 * 新用户在跟课本走的页面第一次打开时弹一次；点「以后再说」这次打开浏览器期间不再弹。
 * 都存在 sumsum:* 键里，登录后跟着账号同步（js/store.js、js/sync.js）。无 DOM 的部分 node 下由 tools/check-profile.js 校验。
 */
;(function (root) {
  'use strict'

  var KEY = 'sumsum:profile:v1'
  var AT_KEY = 'sumsum:progress-at:v1'
  var MODE_KEY = 'sumsum:kousuan:mode:v1'
  var SHIZI_KEY = 'sumsum:shizi:v1'
  var LATER_KEY = 'sumsum-profile-later' /* sessionStorage，不同步 */
  var STALE_DAYS = 21

  /* 能选的年级。三年级以上不列，免得家长以为有内容 */
  var GRADES = [[1, '一年级'], [2, '二年级']]
  /* 各板块做好了哪几册（2026-11-30 起按板块分：二年级口算、识字写字先做，奥数、知识点、复习卷后补）。
     课本编号同 js/kousuan-tags.js、js/shizi-rj-data.js（bsd2a = 北师大二上）。
     档案里的那册没做：退回这个板块做好的、不晚于它的最后一册（二年级下册没做、上册做了就用上册；都没做就一年级下册）。
     加一册：先把数据做好，再在这里加上（tools/check-profile.js 核对每一册在数据里真有） */
  var READY = {
    kousuan: ['rj1a', 'rj1b', 'bsd1a', 'bsd1b', 'rj2a', 'rj2b', 'bsd2a', 'bsd2b'],
    cards: ['rj1a', 'rj1b', 'bsd1a', 'bsd1b', 'rj2a', 'rj2b', 'bsd2a', 'bsd2b'],
    fuxi: ['rj1a', 'bsd1a', 'rj2a', 'bsd2a'], /* 下册复习卷还没做；二年级上册 11-30 北师大、12-01 人教 */
    shizi: ['rj1a', 'rj1b', 'rj2a', 'rj2b'],
    xie: ['rj1a', 'rj1b', 'rj2a', 'rj2b']
  }
  var AREA_NAMES = { kousuan: '口算', cards: '数学知识点', fuxi: '复习卷', shizi: '识字', xie: '写字' }
  var MATH_AREAS = { kousuan: 1, cards: 1, fuxi: 1 }
  var GRADE_NAMES = ['', '一年级', '二年级', '三年级', '四年级', '五年级', '六年级']
  var TERMS = [['a', '上学期', '上册'], ['b', '下学期', '下册']]
  var MATH = [['rj', '人教版'], ['bsd', '北师大版']]

  function isObj(v) { return !!v && typeof v === 'object' && !Array.isArray(v) }
  function label(list, id) {
    for (var i = 0; i < list.length; i++) if (list[i][0] === id) return list[i][1]
    return ''
  }
  function gradeName(g) { return GRADE_NAMES[g] || '' }
  function termName(t) { return t === 'b' ? '下学期' : '上学期' }
  function termBook(t) { return t === 'b' ? '下册' : '上册' }

  /* ---------------- 按日期自动升年级、换学期（2026-11-29 站长定） ----------------
   * 每年 9 月 1 日升一个年级、换上册；2 月 15 日换下册（寒假里先预习下册）。按本机日期算。
   * 档案里记入学年份 enroll（一年级上学期那年的 9 月）；年级、学期由日期算出来。
   * 家长手动点的学期和日期对不上（学校开学早、暑假预习下一学期）→ 记成 manual，只管到下一个换学期的日子。
   */
  function pad(n) { return (n < 10 ? '0' : '') + n }
  function ymd(now) {
    var d = new Date(now == null ? Date.now() : now)
    return { y: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate() }
  }
  function dayStr(now) {
    var t = ymd(now)
    return t.y + '-' + pad(t.m) + '-' + pad(t.d)
  }
  /* 现在是哪个学年（y = 这一学年开学那年）、哪个学期 */
  function period(now) {
    var t = ymd(now)
    if (t.m >= 9) return { y: t.y, term: 'a' }
    if (t.m === 1 || (t.m === 2 && t.d < 15)) return { y: t.y - 1, term: 'a' }
    return { y: t.y - 1, term: 'b' }
  }
  /* 下一个换学期的日子（YYYY-MM-DD） */
  function nextSwitch(now) {
    var t = ymd(now)
    if (t.m >= 9) return (t.y + 1) + '-02-15'
    if (t.m === 1 || (t.m === 2 && t.d < 15)) return t.y + '-02-15'
    return t.y + '-09-01'
  }
  function dateOf(str) {
    var p = String(str).split('-')
    return new Date(+p[0], +p[1] - 1, +p[2], 12).getTime()
  }

  /* 家长选了年级 g、学期 t → 入学年份 + 是不是手动改的学期 */
  function pick(g, t, now) {
    var p = period(now)
    if (t === p.term) return { enroll: p.y - g + 1, manual: null }
    if (t === 'a') {
      /* 下学期期间选了上学期：7、8 月是暑假，孩子马上升这个年级（预习）；别的月份是还在学上册（进度慢） */
      var m = ymd(now).m
      var y = m === 7 || m === 8 ? p.y + 1 : p.y
      return { enroll: y - g + 1, manual: { grade: g, term: 'a', until: nextSwitch(now) } }
    }
    /* 上学期期间选了下学期：学校开学早，或者提前学 */
    return { enroll: p.y - g + 1, manual: { grade: g, term: 'b', until: nextSwitch(now) } }
  }

  /* 按入学年份和日期算出来的年级学期（手动改的学期没过期就照手动的） */
  function effective(k, now) {
    if (k.manual && dayStr(now) < k.manual.until) return { grade: k.manual.grade, term: k.manual.term }
    var p = period(now)
    var g = p.y - k.enroll + 1
    if (g < 1) return { grade: 1, term: 'a' } /* 还没入学（暑假里选了下学期才上一年级） */
    return { grade: Math.min(g, 6), term: p.term }
  }

  function clean(k) {
    if (!isObj(k)) return null
    var g = Number(k.grade)
    var grade = g >= 1 && g <= 6 && Math.floor(g) === g ? g : null
    var term = k.term === 'a' || k.term === 'b' ? k.term : null
    var math = k.math === 'rj' || k.math === 'bsd' ? k.math : null
    if (!grade || !term || !math) return null
    var out = { grade: grade, term: term, math: math }
    var e = Number(k.enroll)
    if (e >= 2000 && e <= 2100 && Math.floor(e) === e) out.enroll = e
    var mn = k.manual
    if (out.enroll && isObj(mn) && Number(mn.grade) >= 1 && Number(mn.grade) <= 6 && (mn.term === 'a' || mn.term === 'b') &&
        /^\d{4}-\d{2}-\d{2}$/.test(String(mn.until))) {
      out.manual = { grade: Number(mn.grade), term: mn.term, until: mn.until }
    }
    if (/^\d[ab]$/.test(String(k.at || ''))) out.at = k.at
    var nt = k.notice
    if (isObj(nt) && /^\d[ab]$/.test(String(nt.to)) && /^\d{4}-\d{2}-\d{2}$/.test(String(nt.on))) out.notice = { to: nt.to, on: nt.on }
    if (/^kid\d+$/.test(String(k.id || ''))) out.id = k.id
    var nm = String(k.name || '').replace(/[<>&"]/g, '').trim().slice(0, NAME_MAX)
    if (nm) out.name = nm
    return out
  }

  function readRaw(store) {
    var raw = store && store.get(KEY)
    return isObj(raw) && Array.isArray(raw.kids) ? raw : null
  }

  /* ---------------- 多孩子（2026-11-29 会员第 6 期） ----------------
   * kids 里每个孩子一个编号 id：大宝 kid1（老档案没有 id，排第一个的就是大宝），二宝三宝 kid2、kid3……
   * 编号不重复用（seq 记发到第几号）：删了二宝再加一个是 kid4，免得别的设备上二宝的旧记录对上新孩子。
   * 这台设备现在是哪个孩子由 js/store.js 管（store.kid()），档案里的 cur 不再用。
   */
  var MAX_KIDS = 3
  var NAME_MAX = 8
  var DEFAULT_NAMES = ['大宝', '二宝', '三宝']
  function curId(store) { return store && store.kid ? store.kid() : 'kid1' }
  function idOf(k, i) { return isObj(k) && /^kid\d+$/.test(String(k.id || '')) ? k.id : (i === 0 ? 'kid1' : '') }
  function indexOf(raw, id) {
    for (var i = 0; i < raw.kids.length; i++) if (idOf(raw.kids[i], i) === id) return i
    return -1
  }
  function writeKid(store, k) {
    var raw = readRaw(store)
    var out = raw ? { v: 1, cur: 0, seq: Number(raw.seq) || 1, kids: raw.kids.slice() } : { v: 1, cur: 0, seq: 1, kids: [] }
    if (raw && Array.isArray(raw.gone) && raw.gone.length) out.gone = raw.gone.slice()
    var id = curId(store)
    var i = indexOf(out, id)
    if (i < 0) i = id === 'kid1' ? 0 : out.kids.length
    k.id = id
    out.kids[i] = k
    store.set(KEY, out)
  }
  function nameOf(k, i) { return (k && k.name) || DEFAULT_NAMES[i] || ('孩子' + (i + 1)) }

  /* 孩子名单（切换用）：{ id, name, grade, term, summary, cur }。别的孩子只算年级学期给人看，不翻页、不写存储 */
  function kids(store, now) {
    var raw = readRaw(store)
    if (!raw) return []
    now = now == null ? Date.now() : now
    var cur = curId(store)
    var out = []
    raw.kids.forEach(function (x, i) {
      var k = clean(x)
      var id = idOf(x, i)
      if (!k || !id) return
      if (k.enroll) {
        var e = effective(k, now)
        k.grade = e.grade
        k.term = e.term
      }
      out.push({ id: id, name: nameOf(k, i), grade: k.grade, term: k.term, summary: gradeName(k.grade) + termName(k.term), cur: id === cur })
    })
    return out
  }

  /* 加一个孩子（会员才调）：返回新编号；满 3 个或资料不全返回 '' */
  function addKid(store, kid, now) {
    var raw = readRaw(store) || { v: 1, cur: 0, seq: 1, kids: [] }
    if (raw.kids.length >= MAX_KIDS) return ''
    var k = clean(kid)
    if (!k) return ''
    now = now == null ? Date.now() : now
    if (!k.enroll) {
      var r = pick(k.grade, k.term, now)
      k.enroll = r.enroll
      if (r.manual) k.manual = r.manual
    }
    var eff = effective(k, now)
    k.grade = eff.grade
    k.term = eff.term
    k.at = eff.grade + eff.term
    delete k.notice
    var seq = Number(raw.seq) || 1
    raw.kids.forEach(function (x, i) {
      var m = /^kid(\d+)$/.exec(idOf(x, i))
      if (m) seq = Math.max(seq, Number(m[1]))
    })
    k.id = 'kid' + (seq + 1)
    var kidsOut = raw.kids.slice()
    if (kidsOut.length && !idOf(kidsOut[0], 1)) kidsOut[0] = Object.assign({}, kidsOut[0], { id: 'kid1' })
    kidsOut.push(k)
    var outA = { v: 1, cur: 0, seq: seq + 1, kids: kidsOut }
    if (Array.isArray(raw.gone) && raw.gone.length) outA.gone = raw.gone.slice()
    store.set(KEY, outA)
    return k.id
  }

  /* 删一个孩子（大宝删不了）：从名单里拿掉，他的记录全部清空；正在用的就是他 → 回到大宝 */
  function removeKid(store, id) {
    var raw = readRaw(store)
    if (!raw || id === 'kid1') return false
    var i = indexOf(raw, id)
    if (i < 0) return false
    var kidsOut = raw.kids.slice()
    kidsOut.splice(i, 1)
    /* gone：删掉的孩子编号，同步合并档案时别的设备不会把他加回来（js/store.js mergeProfile） */
    var gone = (Array.isArray(raw.gone) ? raw.gone : []).concat([id]).filter(function (x, j, arr) { return arr.indexOf(x) === j })
    store.set(KEY, { v: 1, cur: 0, seq: Math.max(Number(raw.seq) || 1, Number(id.slice(3)) || 1), kids: kidsOut, gone: gone })
    if (store.clearKid) store.clearKid(id)
    if (curId(store) === id && store.setKid) store.setKid('kid1')
    return true
  }

  /* 切到另一个孩子：记在本机，重新打开这一页 */
  function switchTo(id) {
    var S = root.SumSum
    if (!S || !S.store || !S.store.setKid) return
    S.store.setKid(id)
    reload()
  }

  /* 当前孩子的小名（两个以上孩子时纸角印，js/sheets.js） */
  function curName(store) {
    var list = kids(store)
    if (list.length < 2) return ''
    for (var i = 0; i < list.length; i++) if (list[i].cur) return list[i].name
    return ''
  }

  /*
   * 当前孩子的档案（年级、学期按今天的日期算好）。
   * 顺带「翻页」：没记入学年份的老档案补上；日期过了换学期的日子 → 改档案、换各学科课本、记一条提醒给「今天」页。
   * 不管家长先打开哪一页，那一页就把课本换掉（2026-11-29 方案复审）。
   */
  function get(store, now) {
    var raw = readRaw(store)
    if (!raw) return null
    var idx = indexOf(raw, curId(store))
    var k = idx < 0 ? null : clean(raw.kids[idx])
    if (!k) return null
    now = now == null ? Date.now() : now
    var before = JSON.stringify(k)
    if (!k.enroll) {
      /* 老档案（11 月填的）：照当时选的年级学期推入学年份；选了和日期不对的学期算手动改 */
      var r = pick(k.grade, k.term, now)
      k.enroll = r.enroll
      if (r.manual) k.manual = r.manual
      else delete k.manual
      k.at = k.grade + k.term
    }
    if (k.manual && dayStr(now) >= k.manual.until) delete k.manual
    var eff = effective(k, now)
    var key = eff.grade + eff.term
    if (!k.at) k.at = key
    if (key !== k.at) {
      k.grade = eff.grade
      k.term = eff.term
      k.at = key
      k.notice = { to: key, on: dayStr(now) }
      apply(store, k)
      /* 换了课本，「学到哪」重新算三周，免得同一天又提醒「还在第几单元吗」 */
      touch(store, 'math', now)
      touch(store, 'yuwen', now)
    }
    if (JSON.stringify(k) !== before) writeKid(store, k)
    return k
  }

  /* 存档案。kid 里没带入学年份（弹框以外的地方存的、老代码）→ 照年级学期和今天的日期推 */
  function save(store, kid, now) {
    var k = clean(kid)
    if (!k) return null
    now = now == null ? Date.now() : now
    if (!k.enroll) {
      var r = pick(k.grade, k.term, now)
      k.enroll = r.enroll
      if (r.manual) k.manual = r.manual
    }
    var eff = effective(k, now)
    k.grade = eff.grade
    k.term = eff.term
    k.at = eff.grade + eff.term
    delete k.notice /* 家长刚看过、改过，不用再提醒 */
    writeKid(store, k)
    return k
  }

  /* 「今天」页的提醒：换学期那天记下的，家长点「知道了」或改过档案就没了 */
  function notice(store, now) {
    var k = get(store, now)
    if (!k || !k.notice) return null
    return { kid: k, to: k.notice.to, on: k.notice.on, text: noticeText(k) }
  }
  function noticeText(k) {
    var name = gradeName(k.grade) + termBook(k.term)
    var ok = ['kousuan', 'shizi', 'xie'].filter(function (a) { return readyFor(k, a) })
    if (ok.length === 3) return '已经换到' + name + '了：口算、识字、写字从今天起按' + name + '出题。数学、语文学到哪，要重新选一下。'
    var lead = k.term === 'a' ? '孩子升到' + gradeName(k.grade) + '了。' : '已经换到' + name + '了。'
    if (!ok.length) return lead + name + '的课本正在做，先接着按' + fallbackName(k, 'kousuan') + '出题。'
    var redo = ok.indexOf('kousuan') >= 0 ? (ok.length > 1 ? '数学、语文' : '数学') : '语文'
    return lead + areaList(ok) + '从今天起按' + name + '出题，' + redo + '学到哪要重新选一下。' + notReadyNote(k)
  }
  function areaList(areas) { return areas.map(function (a) { return AREA_NAMES[a] }).join('、') }
  function dismiss(store) {
    var raw = readRaw(store)
    var idx = raw ? indexOf(raw, curId(store)) : -1
    var k = idx < 0 ? null : clean(raw.kids[idx])
    if (!k || !k.notice) return
    delete k.notice
    writeKid(store, k)
  }

  /* 这个板块照哪一册出：档案那册做好了就是它，没做好退回做好的、不晚于它的最后一册（年级本身照记）。
     area 不写：数学按口算、语文按识字 */
  function verOf(k, area) { return MATH_AREAS[area] ? k.math : 'rj' }
  function contentOf(k, area) {
    area = area || 'kousuan'
    var ver = verOf(k, area)
    var want = k.grade * 2 + (k.term === 'b' ? 1 : 0)
    var best = null
    ;(READY[area] || []).forEach(function (id) {
      var m = BOOK_RE.exec(id)
      if (!m || m[1] !== ver) return
      var n = Number(m[2]) * 2 + (m[3] === 'b' ? 1 : 0)
      if (n <= want && (!best || n > best.n)) best = { n: n, grade: Number(m[2]), term: m[3] }
    })
    return best ? { grade: best.grade, term: best.term } : { grade: 1, term: 'b' }
  }
  function readyFor(k, area) {
    if (!k) return false
    var c = contentOf(k, area)
    return c.grade === k.grade && c.term === k.term
  }
  function fallbackName(k, area) { var c = contentOf(k, area); return gradeName(c.grade) + termBook(c.term) }
  /* 页面上课本名后面跟的一句（二年级的课本正在做） */
  function waitTag(k, area) {
    return k && !readyFor(k, area) ? '（' + gradeName(k.grade) + termBook(k.term) + '的课本正在做）' : ''
  }
  /* 口算、识字、写字里还没做的那几样（今天页、档案弹框里说一句）；都做好了返回空 */
  function notReadyNote(k) {
    if (!k) return ''
    var name = gradeName(k.grade) + termBook(k.term)
    /* 数学课本还没选：口算照哪本都不知道，别说它「还在做」（2026-12-26，新用户第一次打开档案就看到这句错话） */
    var miss = ['kousuan', 'shizi', 'xie'].filter(function (a) { return (k.math || !MATH_AREAS[a]) && !readyFor(k, a) })
    if (!miss.length) return ''
    if (miss.length === 3) return name + '的课本正在做，先按' + fallbackName(k, 'kousuan') + '出题。'
    return areaList(miss) + '的' + name + '还在做，先按' + fallbackName(k, miss[0]) + '出题。'
  }
  /* 档案这一册，口算、识字、写字至少有一样做好了（今天页才放「去选学到哪」） */
  function anyReady(k) { return ['kousuan', 'shizi', 'xie'].some(function (a) { return readyFor(k, a) }) }

  /* 课本编号：和 js/kousuan-tags.js、js/shizi-rj-data.js 的 BOOKS 一致（rj1a = 人教 / 统编一上） */
  function mathBook(k, area) { if (!k) return ''; var c = contentOf(k, area || 'kousuan'); return k.math + c.grade + c.term }
  function yuwenBook(k, area) { if (!k) return ''; var c = contentOf(k, area || 'shizi'); return 'rj' + c.grade + c.term }
  function mathName(k, area) { if (!k) return ''; var c = contentOf(k, area || 'kousuan'); return label(MATH, k.math) + gradeName(c.grade) + termBook(c.term) }
  function yuwenName(k, area) { if (!k) return ''; var c = contentOf(k, area || 'shizi'); return '统编版' + gradeName(c.grade) + termBook(c.term) }
  function summary(k) { return k ? gradeName(k.grade) + termName(k.term) + ' · 数学' + label(MATH, k.math) : '' }

  var BOOK_RE = /^(rj|bsd)(\d)([ab])$/

  /* 老用户：本机口算已经按教材出题 → 推出档案。推不全返回 null（要问）；hint 是推出来的半截，给弹框预填 */
  function infer(store) {
    var mode = store.get(MODE_KEY)
    var sz = store.get(SHIZI_KEY)
    var m = isObj(mode) && mode.kind === 'book' && BOOK_RE.exec(String(mode.book || ''))
    var y = isObj(sz) && /^rj\d[ab]$/.test(String(sz.book || '')) && BOOK_RE.exec(sz.book)
    /* 数学和识字的学期对不上（数学一上、识字已经一下）：不悄悄定，弹框问（预填数学课本），
       免得照数学定成上学期、把识字写字的进度改回上册（2026-11-28 复审） */
    if (m && y && (y[2] !== m[2] || y[3] !== m[3])) return { kid: null, hint: { grade: Number(m[2]), term: null, math: m[1] } }
    if (m) return { kid: clean({ grade: Number(m[2]), term: m[3], math: m[1] }), hint: null }
    var hint = y ? { grade: Number(y[2]), term: y[3] } : null
    return { kid: null, hint: hint }
  }

  /* 档案定了（或改了）→ 改各学科的课本：只换课本，不碰别的设置。
     progress：{ mathUnit, yuwenLesson }，弹框里顺手选了「学到哪」就带上 */
  function apply(store, kid, progress) {
    var k = clean(kid)
    if (!k) return
    progress = progress || {}
    var mb = mathBook(k)
    var mode = store.get(MODE_KEY)
    if (isObj(mode) || progress.mathUnit != null) {
      var next = Object.assign({}, isObj(mode) ? mode : { kind: 'level' })
      if (next.book !== mb) {
        next.book = mb
        delete next.unit /* 换了课本：单元由 js/kousuan-mode.js cleanMode 按月份重猜 */
      }
      if (progress.mathUnit != null) next.unit = Number(progress.mathUnit)
      store.set(MODE_KEY, next)
    }
    var yb = yuwenBook(k)
    var sz = store.get(SHIZI_KEY)
    if (isObj(sz) || progress.yuwenLesson != null) {
      var s = Object.assign({}, isObj(sz) ? sz : {})
      /* 认字：用课本字表（或还没选过）才跟档案走；用某恩的不动 */
      if (!s.book || /^rj\d[ab]$/.test(String(s.book))) {
        if (s.book !== yb) {
          s.book = yb
          s.lesson = /b$/.test(yb) ? 1 : 0 /* 同 js/shizi-main.js readForm：下册从第 1 课，上册默认整册学完 */
        }
        if (progress.yuwenLesson != null) s.lesson = Number(progress.yuwenLesson)
      }
      /* 写字一律跟档案的课本 */
      var xb = yuwenBook(k, 'xie')
      if (s.xieBook !== xb) {
        s.xieBook = xb
        s.xieLesson = 0
      }
      store.set(SHIZI_KEY, s)
    }
    if (progress.mathUnit != null) touch(store, 'math')
    if (progress.yuwenLesson != null) touch(store, 'yuwen')
  }

  function touch(store, subject, now) {
    var raw = store.get(AT_KEY)
    var out = Object.assign({}, isObj(raw) ? raw : {})
    out[subject] = now || Date.now()
    store.set(AT_KEY, out)
  }

  /* 「今天」页提醒：哪些学科的「学到哪」三周没改了。没记录过的从现在算起（只记一下，不提醒） */
  function stale(store, now) {
    now = now || Date.now()
    var k = get(store, now)
    if (!k) return []
    var at = store.get(AT_KEY)
    at = isObj(at) ? at : {}
    var out = []
    var mode = store.get(MODE_KEY)
    if (isObj(mode) && mode.kind === 'book') {
      if (!at.math) touch(store, 'math', now)
      else if (now - at.math > STALE_DAYS * 864e5) out.push('math')
    }
    var sz = store.get(SHIZI_KEY)
    if (isObj(sz) && /^rj\d[ab]$/.test(String(sz.book || ''))) {
      if (!at.yuwen) touch(store, 'yuwen', now)
      else if (now - at.yuwen > STALE_DAYS * 864e5) out.push('yuwen')
    }
    return out
  }

  /* ---------------- 弹框（只在浏览器里） ---------------- */

  var doc = root.document

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]
    })
  }

  function seg(name, list, on) {
    return '<div class="seg-ctl" role="group" data-pf="' + name + '">' + list.map(function (x) {
      return '<button type="button" data-v="' + x[0] + '" class="' + (String(x[0]) === String(on) ? 'on' : '') + '">' + x[1] + '</button>'
    }).join('') + '</div>'
  }

  /* 数学「学到哪」：页面上加载了 js/kousuan-tags.js 才有单元表 */
  function mathUnits(k) {
    var KT = root.SumSum && root.SumSum.kousuanTags
    var b = KT && KT.BOOKS[mathBook(k)]
    return b ? b.units.map(function (u, i) { return [i, u[0]] }) : null
  }
  /* 语文「学到哪」：页面上加载了 js/shizi-core.js 才有课表 */
  function yuwenLessons(k) {
    var Z = root.SumSum && root.SumSum.shizi
    if (!Z || !Z.lessonsOf || !Z.hasBook || !Z.hasBook(yuwenBook(k))) return null
    return Z.lessonsOf(yuwenBook(k)).map(function (l) { return [l.i, Z.lessonLabel(l)] })
  }
  function progressSelect(id, list, cur) {
    return '<select class="input" id="' + id + '"><option value="">先不选</option>' + list.map(function (x) {
      return '<option value="' + x[0] + '"' + (cur != null && String(cur) === String(x[0]) ? ' selected' : '') + '>' + esc(x[1]) + '</option>'
    }).join('') + '</select>'
  }

  function loadScript(src) {
    return new Promise(function (resolve) {
      var s = doc.createElement('script')
      s.src = src
      s.onload = resolve
      s.onerror = resolve
      doc.head.appendChild(s)
    })
  }
  function needData() {
    var S = root.SumSum || {}
    var list = []
    if (!S.kousuanTags) list.push('/js/kousuan-tags.js')
    if (!S.shizi) {
      if (!S.shiziData) list.push('/js/shizi-data.js')
      if (!S.shiziRjData) list.push('/js/shizi-rj-data.js')
      list.push('/js/shizi-core.js')
    }
    return list.reduce(function (p, src) { return p.then(function () { return loadScript(src) }) }, Promise.resolve())
  }

  var openDlg = null

  /*
   * 打开档案弹框。返回 Promise：保存了 → 档案；关掉 / 以后再说 → null。
   * opts.first：第一次弹（文案不同，「以后再说」这次浏览器会话不再弹）。
   * 数学、语文的「学到哪」都在各自那一块里（2026-11-29 起不再按页面只问一科；opts.ask 留着不用）。
   */
  function open(opts) {
    opts = opts || {}
    var S = root.SumSum
    var store = S.store
    if (openDlg) openDlg.close()
    var now = Date.now()
    var nowP = period(now)
    var adding = !!opts.add /* 加一个孩子（多孩子，会员） */
    var plan = root.__SUMSUM_PLAN || ''
    var full = plan === 'full'
    var list = kids(store, now)
    var cur = adding ? null : get(store, now)
    var myId = curId(store)
    var state
    if (cur) state = { grade: cur.grade, term: cur.term, math: cur.math, enroll: cur.enroll, manual: cur.manual || null, name: cur.name || '' }
    else {
      /* 第一次填：年级默认一年级、学期按今天的日期，家长只用选数学课本（老设置推出来的半截优先） */
      var hint = opts.hint || {}
      state = { grade: hint.grade || 1, term: hint.term || nowP.term, math: hint.math || null, name: '' }
      var r0 = pick(state.grade, state.term, now)
      state.enroll = r0.enroll
      state.manual = r0.manual
    }
    var mode = adding ? null : store.get(MODE_KEY)
    var sz = adding ? null : store.get(SHIZI_KEY)
    /* 孩子页签：登录了、已经有档案才显示（第一次填不显示）；会员能加到 3 个 */
    var showKids = !opts.first && !!plan && list.length > 0
    var myIndex = 0
    list.forEach(function (k, i) { if (k.id === myId) myIndex = i })
    function kidTabs() {
      if (!showKids) return ''
      return '<div class="pf-kids" role="group" aria-label="切换孩子">' + list.map(function (k) {
        var on = !adding && k.id === myId
        var locked = !full && k.id !== 'kid1'
        return '<button type="button" class="pf-kid' + (on ? ' on' : '') + '" data-pf-kid="' + k.id + '"' + (on ? ' aria-current="true"' : '') + '>' +
          '<b>' + esc(k.name) + '</b><small>' + (locked ? '会员到期，记录留着' : esc(k.summary)) + '</small></button>'
      }).join('') +
        (adding ? '<button type="button" class="pf-kid on" aria-current="true"><b>新孩子</b><small>填好点保存</small></button>' : '') +
        (!adding && list.length < MAX_KIDS ? '<button type="button" class="pf-kid pf-add" data-pf-add><b>+ 加孩子</b><small>' + (full ? '最多 3 个' : '会员功能') + '</small></button>' : '') +
        '</div><p class="pf-kids-note" data-pf-kidnote hidden></p>'
    }

    function fmtDay(str) {
      var p = String(str).split('-')
      return +p[0] + ' 年 ' + +p[1] + ' 月 ' + +p[2] + ' 日'
    }
    function enrollSelect() {
      var m = ymd(now).m
      var years = [nowP.y, nowP.y - 1]
      if (m === 7 || m === 8) years.unshift(nowP.y + 1) /* 暑假：马上上一年级的 */
      if (years.indexOf(state.enroll) < 0) years.push(state.enroll)
      return '<select class="input pf-enroll" data-pf-enroll>' + years.map(function (y) {
        return '<option value="' + y + '"' + (y === state.enroll ? ' selected' : '') + '>' + y + ' 年秋季</option>'
      }).join('') + '</select>'
    }
    /* 年级学期下面那句：下一次什么时候自动换、换成什么 */
    function autoLine() {
      if (state.manual) {
        return '学期是手动选的，和日期对不上没关系，到 ' + fmtDay(state.manual.until) + ' 起又按日期自动换。'
      }
      var at = nextSwitch(now)
      var nx = effective({ enroll: state.enroll }, dateOf(at))
      return '不用每年来改：' + fmtDay(at) + ' 起自动换成' + gradeName(nx.grade) + termName(nx.term) + '。' +
        '每年 9 月 1 日升一个年级，2 月 15 日换下学期。'
    }

    return new Promise(function (resolve) {
      var dlg = doc.createElement('dialog')
      dlg.className = 'account-dialog profile-dialog'
      dlg.setAttribute('aria-labelledby', 'profile-title')
      openDlg = dlg
      var done = false
      function finish(v) {
        if (done) return
        done = true
        openDlg = null
        if (dlg.open) dlg.close()
        dlg.remove()
        resolve(v)
      }

      /* 2026-11-29 二期：弹框放大。上面一块是孩子（入学、年级、学期），下面数学、语文并排，英语一行。
         多孩子（下一次上线）在标题下面加一排孩子页签 */
      function body() {
        var ready = clean(state)
        function fixed(label, text, hint) {
          return '<p class="pf-one"><span>' + label + '</span><b>' + text + '</b>' + (hint ? '<small>' + hint + '</small>' : '') + '</p>'
        }
        function row(label, inner, hint) {
          return '<div class="pf-row"><span class="pf-label">' + label + '</span><div class="pf-ctl">' + inner +
            (hint ? '<small>' + hint + '</small>' : '') + '</div></div>'
        }
        var mathAt = ''
        var us = ready && mathUnits(ready)
        if (us) {
          var mu = isObj(mode) && mode.book === mathBook(ready) && mode.unit != null ? mode.unit : null
          mathAt = row('学到', progressSelect('pf-unit', us, mu), '学校现在讲到哪个单元。口算按教材、数学知识点只出教过的。')
        }
        var yuwenAt = ''
        var ls = ready && yuwenLessons(ready)
        if (ls) {
          var textbook = !isObj(sz) || !sz.book || /^rj\d[ab]$/.test(String(sz.book))
          var yl = isObj(sz) && sz.book === yuwenBook(ready) && sz.lesson ? sz.lesson : null
          /* 识字用某恩：进度跟课本无关，不在这儿问（写字练哪一课在写字页选） */
          yuwenAt = textbook
            ? row('学到', progressSelect('pf-lesson', ls, yl), '学校现在讲到哪一课。识字只考教过的字，写字从这一课练起。')
            : fixed('学到', '识字用的是某恩字表', '写字练哪一课在写字页上选')
        }
        var tip = ready ? '' : '<p class="pf-sec-hint">先选好数学课本，下面才能选学到哪。</p>'
        var wait = notReadyNote(state)
        var nameRow = showKids || adding
          ? row('小名', '<input class="input pf-name" data-pf-name maxlength="' + NAME_MAX + '" value="' + esc(state.name || '') +
              '" placeholder="' + (adding ? DEFAULT_NAMES[list.length] || '' : DEFAULT_NAMES[myIndex] || '') + '">', '有两个以上孩子时，印在纸角上，分得清是谁的纸')
          : ''
        var canDel = !adding && showKids && myId !== 'kid1' && !!cur
        return '<div class="help-head"><h2 id="profile-title">' + (opts.first ? '先说说孩子用的课本' : adding ? '加一个孩子' : '孩子档案') + '</h2>' +
            '<button type="button" class="help-close" aria-label="关闭">×</button></div>' +
          '<div class="account-body profile-body">' +
            kidTabs() +
            '<p class="pf-intro">' + (opts.first
              ? '设一次就行，口算、数学知识点、识字、写字都照这个出题。「学到哪」可以先不选。'
              : adding
                ? '填好年级和课本就行。保存后这台电脑切到这个孩子，打的纸、打分、错题都和别的孩子分开记。'
                : '口算、数学知识点、识字、写字都照这个出题。') + '</p>' +
            '<section class="pf-block pf-kid">' +
              nameRow +
              row('入学', enrollSelect(), '孩子哪一年秋季上的一年级') +
              row('年级', seg('grade', GRADES, state.grade)) +
              row('学期', seg('term', TERMS, state.term)) +
              '<p class="pf-auto">' + autoLine() + '</p>' +
              (wait ? '<p class="pf-wait">' + wait + '</p>' : '') +
            '</section>' +
            '<div class="pf-subjects">' +
              '<section class="pf-block"><h3>数学</h3>' +
                row('课本', seg('math', MATH, state.math), '看数学书封面上的出版社') + mathAt + tip +
              '</section>' +
              '<section class="pf-block"><h3>语文</h3>' +
                fixed('课本', ready ? yuwenName(ready) : '统编版', '全国统一，不用选') + yuwenAt +
              '</section>' +
            '</div>' +
            '<section class="pf-block pf-later"><h3>英语</h3>' +
              fixed('课本', '做英语板块时加上') +
            '</section>' +
            '<div class="pf-act"><button type="button" class="btn btn-primary" data-pf-save' + (ready ? '' : ' disabled') + '>保存</button>' +
              (opts.first ? '<button type="button" class="btn" data-pf-later>以后再说</button>' : '') +
              (canDel ? '<button type="button" class="btn pf-del" data-pf-del>删除这个孩子</button>' : '') + '</div>' +
          '</div>'
      }

      /* 重画；before 是改之前的课本：课本没变就留着已经选的「学到哪」，变了就清掉（单元表对不上了） */
      function paint(before) {
        var unit = dlg.querySelector('#pf-unit')
        var lesson = dlg.querySelector('#pf-lesson')
        var keep = { u: unit && unit.value, l: lesson && lesson.value }
        dlg.innerHTML = body()
        var nu = dlg.querySelector('#pf-unit')
        var nl = dlg.querySelector('#pf-lesson')
        if (nu && keep.u && before.m === mathBook(state)) nu.value = keep.u
        if (nl && keep.l && before.y === yuwenBook(state)) nl.value = keep.l
      }

      dlg.addEventListener('click', function (e) {
        if (e.target === dlg || e.target.closest('.help-close')) return finish(null)
        var b = e.target.closest('[data-pf] button')
        if (b) {
          var name = b.parentNode.getAttribute('data-pf')
          var before = { m: mathBook(state), y: yuwenBook(state) }
          state[name] = name === 'grade' ? Number(b.getAttribute('data-v')) : b.getAttribute('data-v')
          if (name !== 'math') {
            /* 点了年级或学期：入学年份跟着算；学期和日期对不上就记成手动改 */
            var r = pick(state.grade, state.term, now)
            state.enroll = r.enroll
            state.manual = r.manual
          }
          paint(before)
          return
        }
        if (e.target.closest('[data-pf-later]')) {
          try { root.sessionStorage.setItem(LATER_KEY, '1') } catch (err) { /* 隐私模式 */ }
          return finish(null)
        }
        var tab = e.target.closest('[data-pf-kid]')
        if (tab) {
          var tid = tab.getAttribute('data-pf-kid')
          if (tid === myId && !adding) return
          if (!full && tid !== 'kid1') return kidNote('会员到期了，这个孩子的纸和错题都还留着，续费后接着用。<a href="/huiyuan">去续费</a>')
          finish(null)
          return switchTo(tid)
        }
        if (e.target.closest('[data-pf-add]')) {
          if (!full) return kidNote('一个账号最多加 3 个孩子，各记各的纸和错题，这是会员功能。<a href="/huiyuan">开通会员</a>')
          finish(null)
          open({ add: true }).then(function (k) { if (k) reload() })
          return
        }
        var del = e.target.closest('[data-pf-del]')
        if (del) {
          /* 点两次才删（不用浏览器的确认框）：第一次把按钮换成要再点一次的说明 */
          if (!del.hasAttribute('data-armed')) {
            del.setAttribute('data-armed', '1')
            del.textContent = '再点一次：删掉「' + (state.name || DEFAULT_NAMES[myIndex] || '这个孩子') + '」的全部纸和错题记录'
            return
          }
          removeKid(store, myId)
          finish(null)
          return reload()
        }
        if (e.target.closest('[data-pf-save]')) {
          var unit = dlg.querySelector('#pf-unit')
          var lesson = dlg.querySelector('#pf-lesson')
          var kid
          if (adding) {
            var nid = addKid(store, state, now)
            if (!nid) return
            store.setKid(nid)
            kid = get(store, now)
          } else kid = save(store, state, now)
          if (!kid) return
          apply(store, kid, {
            mathUnit: unit && unit.value !== '' ? Number(unit.value) : null,
            yuwenLesson: lesson && lesson.value !== '' ? Number(lesson.value) : null
          })
          finish(kid)
        }
      })
      function kidNote(html) {
        var n = dlg.querySelector('[data-pf-kidnote]')
        if (!n) return
        n.innerHTML = html
        n.hidden = false
      }
      dlg.addEventListener('input', function (e) {
        if (e.target.matches && e.target.matches('[data-pf-name]')) state.name = e.target.value
      })
      /* 改入学年份：年级学期按日期重算，手动改的学期作废 */
      dlg.addEventListener('change', function (e) {
        if (!e.target.matches || !e.target.matches('[data-pf-enroll]')) return
        var before = { m: mathBook(state), y: yuwenBook(state) }
        state.enroll = Number(e.target.value)
        state.manual = null
        var eff = effective(state, now)
        state.grade = eff.grade
        state.term = eff.term
        paint(before)
      })
      dlg.addEventListener('cancel', function () { finish(null) })
      /* 「学到哪」要单元表、课表：页面上没加载的（游戏页从账号菜单打开）现取，取不到就不显示这两项 */
      needData().then(function () {
        dlg.innerHTML = body()
        doc.body.appendChild(dlg)
        dlg.showModal()
      })
    })
  }

  /*
   * 跟课本走的页面打开时调：有档案 → 直接给；老用户推得出 → 存下给；
   * 都没有 → 等登录同步（换了新设备，云端的档案还没下来）再看一眼，还没有就弹框（这次会话点过「以后再说」就不弹）。
   * 返回 Promise：{ kid, fresh }，fresh = 这次刚设的（页面要按新课本重新出）。
   */
  function ensure(opts) {
    var S = root.SumSum
    var store = S.store
    var k = get(store)
    if (k || store.embed) return Promise.resolve({ kid: k, fresh: false }) /* 藏在今天页里出题：不弹档案 */
    var guess = infer(store)
    if (guess.kid) return Promise.resolve({ kid: save(store, guess.kid), fresh: false })
    var later = false
    try { later = root.sessionStorage.getItem(LATER_KEY) === '1' } catch (e) { /* 隐私模式 */ }
    if (later) return Promise.resolve({ kid: null, fresh: false })
    /* 页面脚本可能在 js/account-ui.js 之前跑：等整页脚本都跑完，再等登录同步（最多 2.5 秒） */
    var parsed = doc.readyState === 'loading'
      ? new Promise(function (r) { doc.addEventListener('DOMContentLoaded', r) })
      : Promise.resolve()
    var wait = parsed.then(function () {
      var sync = S.accountUI && S.accountUI.initialSync
      return sync ? Promise.race([sync, new Promise(function (r) { root.setTimeout(r, 2500) })]) : null
    })
    return wait.then(function () {
      var again = get(store)
      if (again) return { kid: again, fresh: false }
      var g2 = infer(store)
      if (g2.kid) return { kid: save(store, g2.kid), fresh: false }
      return open(Object.assign({ first: true, hint: g2.hint }, opts || {})).then(function (kid) { return { kid: kid, fresh: !!kid } })
    })
  }

  /*
   * 页面开头照本机的档案出了题；等登录同步回来（换了设备、别的设备改过档案），档案变了就按新的重开这一页。
   * used：页面开头用的档案（没有就 null）
   */
  function watch(used) {
    if (!doc) return
    var S = root.SumSum
    var parsed = doc.readyState === 'loading'
      ? new Promise(function (r) { doc.addEventListener('DOMContentLoaded', r) })
      : Promise.resolve()
    parsed.then(function () {
      var sync = S.accountUI && S.accountUI.initialSync
      return sync || null
    }).then(function () {
      if (JSON.stringify(get(S.store)) !== JSON.stringify(used || null) && (used || get(S.store))) reload()
    })
  }

  /* 改了档案后重新打开这一页：去掉网址参数。口算、识字会把设置抄进网址（?src=book:…、?book=…），
     带着刷新会被当成「分享来的链接」照旧课本出（2026-11-28 测出来的）。识字页停在哪个页签（?tab=）留着 */
  function reload() {
    var tab = /[?&]tab=(learn|review)\b/.exec(root.location.search)
    root.location.href = root.location.pathname + (tab ? '?tab=' + tab[1] : '')
  }

  /* 页面上的「改」：[data-profile-open] 点了打开档案，保存了就刷新（各页按新课本重出） */
  if (doc) {
    doc.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-profile-open]')
      if (!b) return
      e.preventDefault()
      open({ ask: b.getAttribute('data-profile-open') || '' }).then(function (kid) { if (kid) reload() })
    })
  }

  root.SumSum = root.SumSum || {}
  root.SumSum.profile = {
    KEY: KEY,
    AT_KEY: AT_KEY,
    STALE_DAYS: STALE_DAYS,
    get: get,
    save: save,
    kids: kids,
    addKid: addKid,
    removeKid: removeKid,
    switchTo: switchTo,
    curName: curName,
    MAX_KIDS: MAX_KIDS,
    period: period,
    nextSwitch: nextSwitch,
    pick: pick,
    effective: effective,
    notice: notice,
    dismiss: dismiss,
    notReadyNote: notReadyNote,
    waitTag: waitTag,
    readyFor: readyFor,
    anyReady: anyReady,
    READY: READY,
    gradeName: gradeName,
    clean: clean,
    infer: infer,
    apply: apply,
    touch: touch,
    stale: stale,
    mathBook: mathBook,
    yuwenBook: yuwenBook,
    mathName: mathName,
    yuwenName: yuwenName,
    summary: summary,
    open: open,
    ensure: ensure,
    watch: watch,
    reload: reload
  }
})(typeof window !== 'undefined' ? window : globalThis)
