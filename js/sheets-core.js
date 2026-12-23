/**
 * 纸记录（扫码打分）核心：纸号、记录结构、清理（没打分 60 天、打过分 400 天）、按错题定档、待打分列表与历史，
 * 以及打完分怎么作用到下一张（口算 / 奥数；识字、拼音各有自己的规则）。
 *
 * 2026-11-27 起打分只有一种手感（docs/superpowers/specs/2026-11-27-practice-loop-design.md）：
 * 选「全对」或点错题 → 提交。只给练习四板块（口算、奥数、识字、拼音）打分，游戏不打分。
 *
 * 每张打印出去的纸一个同步键 sumsum:sheet:v1:<纸号>（按键合并：电脑出新纸、手机打分互不覆盖）。
 * 同步不传播删除，所以清理要服务器（拉取时）和本机（同步前）按同一条规则各删一次，
 * 见 server/auth-core.js dataPull 与 js/sync.js。
 *
 * 记录里的档位 good / ok / bad 由错题比例自动算（levelFromWrong），家长看不到，奥数用它决定已学 / 待复习。
 *
 * 无 DOM 依赖，node 下由 tools/check-sheets.js 校验。
 */
;(function (root) {
  'use strict'

  var PREFIX = 'sumsum:sheet:v1:'
  var KEEP_DAYS = 60
  var DAY = 86400000
  var ID_CHARS = '23456789abcdefghjkmnpqrstuvwxyz'
  var ID_RE = /^[23456789abcdefghjkmnpqrstuvwxyz]{6}$/

  /* 各板块打分卡的格子长什么样：three = 题（口算算式 / 奥数题号）；chars = 字；pinyin = 按组排的音节。
     游戏不在这里：2026-11-27 起游戏不打分 */
  var MODULE_KIND = {
    kousuan: 'three',
    aoshu: 'three',
    fuxi: 'three',
    shizi: 'chars',
    pinyin: 'pinyin'
  }
  var PRACTICE = ['kousuan', 'aoshu', 'shizi', 'pinyin', 'fuxi']

  function isPractice(module) {
    return PRACTICE.indexOf(module) >= 0
  }

  var MODULE_LABEL = {
    kousuan: '口算',
    aoshu: '奥数',
    shudu: '数独',
    huochai: '火柴',
    mima: '密码',
    migong: '迷宫',
    zhizhi: '数织',
    shizi: '识字',
    pinyin: '拼音',
    fuxi: '复习卷'
  }

  /* ---------- 纸号 ---------- */

  /* FNV-1a 32 位，再按字符集取 6 位：同一张纸（板块 + 设置 + 种子 + 日期）重渲染纸号不变 */
  function makeId(parts) {
    var str = String(parts)
    var h = 0x811c9dc5
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i)
      h = Math.imul(h, 16777619) >>> 0
    }
    var out = ''
    for (var k = 0; k < 6; k++) {
      out += ID_CHARS.charAt(h % ID_CHARS.length)
      h = Math.floor(h / ID_CHARS.length)
      if (h < ID_CHARS.length) h = (Math.imul(h ^ (k + 1) ^ 0x9e3779b9, 16777619) >>> 0)
    }
    return out
  }

  function validId(id) {
    return typeof id === 'string' && ID_RE.test(id)
  }

  function keyOf(id) {
    return PREFIX + id
  }

  function isSheetKey(k) {
    return typeof k === 'string' && k.indexOf(PREFIX) === 0
  }

  /* ---------- 记录 ---------- */

  function newRecord(info, now) {
    return {
      id: info.id,
      module: info.module,
      title: String(info.title || ''),
      date: info.date,
      printedAt: now,
      units: Array.isArray(info.units) ? info.units : [],
      items: Array.isArray(info.items) ? info.items : [],
      ref: info.ref || null,
      rating: null,
      wrong: null,
      applied: null
    }
  }

  function parse(raw) {
    if (raw && typeof raw === 'object') return raw
    try {
      var o = JSON.parse(raw)
      return o && typeof o === 'object' && typeof o.id === 'string' ? o : null
    } catch (e) {
      return null
    }
  }

  function lastTouched(rec) {
    var t = Math.max(Number(rec.printedAt) || 0, Number(rec.doneAt) || 0)
    if (rec.rating && typeof rec.rating === 'object') {
      Object.keys(rec.rating).forEach(function (k) {
        var r = rec.rating[k]
        if (r && Number(r.at) > t) t = Number(r.at)
      })
    }
    return t
  }

  /* 该清理的纸键：坏了的、没打过分且最后一次动它（打印 / 打分）早于 60 天、打过分的早于 400 天。
     2026-11-29 第 3 期：打过分的纸要留一学年给错题本和期末总复习卷用（满 60 天瘦身，见 slim） */
  var KEEP_RATED_DAYS = 400
  function staleKeys(entries, now) {
    var limit = now - KEEP_DAYS * DAY
    var ratedLimit = now - KEEP_RATED_DAYS * DAY
    var out = []
    entries.forEach(function (e) {
      if (!isSheetKey(e.key)) return
      var r = parse(e.value)
      if (!r) return out.push(e.key)
      var t = lastTouched(r)
      if (t < (rated(r) ? ratedLimit : limit)) out.push(e.key)
    })
    return out
  }

  /* 瘦身：打过分、满 60 天的纸，没错的题去掉题面（大头），其余字段原样留着
     （applied 改分时撤回要用，ref / skipped / doneAt 打分页要读）。错了的题留着题面给错题本看。
     返回瘦过的记录，不用瘦返回 null */
  function slim(rec, now) {
    if (!rec || rec.slim || !rated(rec) || lastTouched(rec) >= now - KEEP_DAYS * DAY) return null
    var w = {}
    ;(Array.isArray(rec.wrong) ? rec.wrong : []).forEach(function (k) { w[k] = 1 })
    var out = Object.assign({}, rec)
    out.items = (rec.items || []).map(function (it) {
      if (w[it.key]) return it
      var o = Object.assign({}, it)
      delete o.label
      delete o.stem
      delete o.answer
      return o
    })
    out.slim = true
    return out
  }

  /* ---------- 定档 ---------- */

  /* 展开点了错题时自动选档：错 0–1 题 → 会了；错一半及以上 → 不会；其余 → 一般。
     题很少时（≤2 题）错 1 题算一般 */
  function levelFromWrong(total, wrong) {
    if (wrong * 2 >= total && total > 0 && wrong > 0 && !(total <= 2 && wrong === 1)) return 'bad'
    if (wrong === 0 || (wrong === 1 && total > 2)) return 'good'
    return 'ok'
  }

  function rated(rec) {
    return !!(rec.rating && Object.keys(rec.rating).length)
  }

  /* ---------- 待打分 ---------- */

  function pad(n) {
    return (n < 10 ? '0' : '') + n
  }

  function prevDate(d) {
    var p = String(d).split('-')
    var t = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]) - DAY)
    return t.getUTCFullYear() + '-' + pad(t.getUTCMonth() + 1) + '-' + pad(t.getUTCDate())
  }

  /* 一张纸打过分没有：口算 / 奥数看 rating，识字 / 拼音由调用方按板块数据填 rec.done */
  function isDone(rec) {
    return !!(rec && (rated(rec) || rec.done))
  }

  /* 识字每日卷：这张卷已经结算过、但这张纸自己没有打分记录时，算不算打过分（2026-12-23）。
     打完分以后又重新打印的 → 新的一张，没打分；打分之前就印了的另一张 → 跟着那张算，错的字也带上 */
  function shiziDone(rec, records) {
    if (rec.done) return rec
    var chars = function (r) { return (r.items || []).map(function (it) { return it.key }).join('') }
    var mine = chars(rec)
    var twin = null
    records.forEach(function (r) {
      if (r.id === rec.id || r.module !== 'shizi' || !r.done || r.skipped || !r.ref || r.ref.kind !== 'daily') return
      if (r.ref.d !== rec.ref.d || chars(r) !== mine) return
      if (!twin || (r.doneAt || 0) > (twin.doneAt || 0)) twin = r
    })
    if (twin && (rec.printedAt || 0) > (twin.doneAt || 0)) return Object.assign({}, rec, { done: false })
    return Object.assign({}, rec, { done: true }, twin ? { wrong: twin.wrong, doneAt: twin.doneAt } : {})
  }

  /* 待打分：练习四板块、打印后 2 天内（今天和昨天）、还没打分的纸，新的在前。module 给了就只看这个板块。
     更早没打的不催（站长 11-27 定：不累积），到历史里能补 */
  function pending(records, today, module) {
    var y = prevDate(today)
    return records.filter(function (r) {
      return r && isPractice(r.module) && (!module || r.module === module) &&
        (r.date === today || r.date === y) && !isDone(r) && !r.skipped
    }).sort(function (x, z) {
      return (z.printedAt || 0) - (x.printedAt || 0)
    })
  }

  /* 某板块的历史：60 天内打印过的全部纸（含打过分的），新的在前 */
  function history(records, module) {
    return records.filter(function (r) {
      return r && r.module === module
    }).sort(function (x, z) {
      return (z.printedAt || 0) - (x.printedAt || 0)
    })
  }

  /* 卡片上的结论：全对 / 错 N 题 / 没打分 */
  function resultText(rec) {
    if (!isDone(rec) || rec.skipped) return '没打分'
    var w = Array.isArray(rec.wrong) ? rec.wrong : []
    /* 拼音一个词点了几个音也只算错 1 题 */
    if (rec.module === 'pinyin') w = w.map(wrongItemKey).filter(function (k, i, a) { return a.indexOf(k) === i })
    var n = w.length
    return n ? '错 ' + n + ' 题' : '全对'
  }

  /* 错题 → 每个打分单位的档位（全对 = 每个单位都 good）。units 为空时整张一个单位 all */
  function levelsFor(rec, wrong) {
    var units = rec.units && rec.units.length ? rec.units : [{ key: 'all' }]
    var set = {}
    ;(wrong || []).forEach(function (k) { set[k] = true })
    var out = {}
    units.forEach(function (u) {
      var mine = (rec.items || []).filter(function (it) { return units.length === 1 || it.unit === u.key })
      var n = mine.filter(function (it) { return set[it.key] }).length
      out[u.key] = { level: mine.length ? levelFromWrong(mine.length, n) : 'good', auto: true }
    })
    return out
  }

  /* 口算 / 奥数提交：wrong 为空 = 全对。档位自动算，再走 saveRating（改分先撤回再作用，不叠加） */
  function submit(store, rec, wrong, now) {
    var w = (wrong || []).filter(function (k) {
      return (rec.items || []).some(function (it) { return it.key === k })
    })
    return saveRating(store, rec, levelsFor(rec, w), w, now)
  }

  /* 拼音提交 → 每题的结果（拼音页 / 打分页共用；写进 pinyin:mark 由调用方做）。
     units = 纸上的组 { key, phase, parent }，items = 题 { key, unit }。规则（设计稿 1.1 第 6 条）：
       独立组：点了 = miss，没点 = ok；
       换题再试（check，卡住时才做）：它跟着的那组或它自己有错题才算做过，否则全组 unpracticed；
       试一试（observe）：和独立组一样——印在纸上就算做了（2026-12-08 修：原来没点错题就记成没做，
       点「全对」时新内容永远记不上，拼音每日卷卡在前几课）。 */
  /* 2026-12-13 拼音词语按字点：错题键 '2.1' = 第 2 题的第 2 个音（从 0 数）。换回题号 */
  function wrongItemKey(k) {
    return String(k).split('.')[0]
  }

  /* 每题错的是哪几个音：{ 题号: [音的序号] }。只点整题的（老草稿、单个音节）不在里面 */
  function pinyinSyllables(rec, wrong) {
    var out = {}
    ;(wrong || []).forEach(function (k) {
      var p = String(k).split('.')
      if (p.length !== 2 || !/^\d+$/.test(p[1])) return
      ;(out[p[0]] = out[p[0]] || []).push(Number(p[1]))
    })
    Object.keys(out).forEach(function (k) { out[k].sort(function (a, b) { return a - b }) })
    return out
  }

  function pinyinResults(rec, wrong) {
    var set = {}
    ;(wrong || []).forEach(function (k) { set[wrongItemKey(k)] = true })
    var hasWrong = {}
    ;(rec.items || []).forEach(function (it) { if (set[it.key]) hasWrong[it.unit] = true })
    var unitOf = {}
    ;(rec.units || []).forEach(function (u) { unitOf[u.key] = u })
    var out = {}
    ;(rec.items || []).forEach(function (it) {
      var u = unitOf[it.unit] || {}
      var done = u.phase === 'check' ? !!(hasWrong[it.unit] || (u.parent && hasWrong[u.parent]))
        : true
      out[it.key] = !done ? 'unpracticed' : set[it.key] ? 'miss' : 'ok'
    })
    return out
  }

  /* 一张纸最后一次打分的时间（没打过分为 0） */
  function ratedAt(rec) {
    var t = 0
    if (rec && rec.rating) {
      Object.keys(rec.rating).forEach(function (k) {
        var r = rec.rating[k]
        if (r && Number(r.at) > t) t = Number(r.at)
      })
    }
    return t
  }

  function levelOf(rec, unit) {
    var r = rec && rec.rating && rec.rating[unit || 'all']
    return r ? r.level : null
  }

  /* ---------- 口算 ---------- */

  function hasCarry(a, b) {
    while (a > 0 || b > 0) {
      if ((a % 10) + (b % 10) >= 10) return true
      a = Math.floor(a / 10)
      b = Math.floor(b / 10)
    }
    return false
  }

  function hasBorrow(a, b) {
    while (b > 0) {
      if (a % 10 < b % 10) return true
      a = Math.floor(a / 10)
      b = Math.floor(b / 10)
    }
    return false
  }

  /* 题目分类：进位加 / 退位减 / 不进退位 / 乘 / 除 / 混合（多于一个运算符） */
  function kousuanCat(q) {
    var t = q.tokens || []
    var ops = t.filter(function (x) { return typeof x === 'string' && x !== '(' && x !== ')' })
    if (ops.length !== 1) return 'mixed'
    var op = ops[0]
    var a = t[0]
    var b = t[2]
    if (op === '×') return 'mul'
    if (op === '÷') return 'div'
    if (op === '+') return hasCarry(a, b) ? 'carry' : 'plain'
    if (op === '−' || op === '-') return a >= b && hasBorrow(a, b) ? 'borrow' : 'plain'
    return 'mixed'
  }

  function kousuanItems(questions) {
    return questions.map(function (q) {
      return { key: q.key, label: q.tokens.join(' ') + ' =', cat: kousuanCat(q) }
    })
  }

  var MUST_MAX = 5

  /* 下一张口算怎么调（只作用于下一张，不改设置）：
     点过的错题最多 5 道原样再出；错题里进退位占一半以上、或整张「不会」→ 临时以进退位为主 */
  function kousuanNext(last, settings) {
    var out = { mustInclude: [], carryOverride: null }
    if (!last || !rated(last)) return out
    var wrong = Array.isArray(last.wrong) ? last.wrong : []
    out.mustInclude = wrong.slice(0, MUST_MAX)
    var cats = {}
    ;(last.items || []).forEach(function (it) { cats[it.key] = it.cat })
    var hard = wrong.filter(function (k) { return cats[k] === 'carry' || cats[k] === 'borrow' }).length
    var want = levelOf(last) === 'bad' || (wrong.length > 0 && hard * 2 >= wrong.length)
    var mode = settings && settings.carryMode
    if (want && (mode === 'random' || mode === 'nocarry')) out.carryOverride = 'carrymore'
    return out
  }

  /* 同一预设最近两张都「会了」→ 提示升到下一个预设（返回它的 label），否则 null */
  function kousuanUpgrade(recs, presets) {
    var list = recs.filter(function (r) { return r && rated(r) }).sort(function (x, z) {
      return ratedAt(z) - ratedAt(x)
    })
    if (list.length < 2) return null
    var a = list[0]
    var b = list[1]
    var pa = a.ref && a.ref.preset
    if (!pa || pa !== (b.ref && b.ref.preset)) return null
    if (levelOf(a) !== 'good' || levelOf(b) !== 'good') return null
    for (var i = 0; i < presets.length - 1; i++) {
      if (presets[i].label === pa) return presets[i + 1].label
    }
    return null
  }

  /* ---------- 错题复习节奏（2026-11-29 会员方案第 2 期，和识字同一个节奏） ----------
     错了 → 第二天出；那次做对 → 隔 3 天再出；再对 → 过关。中间又错从头来。
     复习池每次从打过分的纸记录推算（同拼音），不另存可变的池子：同步按键「新的覆盖旧的」，另存会丢更新。
     口算按题（item.key，同一道算式）；奥数按课（item.unit，一张纸上这一课有一道错就算错，复习时换数字出同类题）。
     只认「到期那天或以后」的那次做对：没到期碰巧又出现做对了，不算复查 */
  var REVIEW_GAP = 3

  function addDays(d, n) {
    var p = String(d).split('-')
    var t = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]) + n * DAY)
    return t.getUTCFullYear() + '-' + pad(t.getUTCMonth() + 1) + '-' + pad(t.getUTCDate())
  }

  /* 过关 30 天后再抽查一次（2026-11-29 第 3 期，站长定）：对了真过关，错了从头来 */
  var RECHECK_GAP = 30

  /* 复习卷（module fuxi，2026-11-29）：口算题（it.ks）算进口算的复习，别的题按题型（it.unit）算进复习卷自己的复习。
     奥数、复习卷按 unit 记，口算按题（key） */
  function inReview(r, module) {
    return !!r && (r.module === module || (module === 'kousuan' && r.module === 'fuxi') || (module === AOSHU_V && r.module === 'aoshu'))
  }
  function reviewKey(r, it, module) {
    if (r.module === 'fuxi') return module === 'kousuan' ? (it.ks ? it.key : '') : (it.ks ? '' : it.unit || '')
    if (module === AOSHU_V) return it.unit ? (it.v ? it.unit + ':' + it.v : it.unit) : ''
    return module === 'aoshu' ? it.unit : it.key
  }

  /* 奥数按「课 + 题型」排复习（2026-12-02 站长定，综合复习卷用）：伪模块 aoshuv 重放同一批奥数纸，
     key = 课:题型（如 chongdie:both）；12-02 以前的纸没记题型，key 就是课（整课算，这一课哪种题型都能抵）。
     错题本、周报仍按课（module aoshu），不受影响 */
  var AOSHU_V = 'aoshuv'

  /* 按时间顺序重放打过分的纸 → 每个 key 的复习状态。
     stage：1 = 等第二天、2 = 等隔 3 天复查、3 = 过关了等 30 天抽查、0 = 彻底过关（只有 all 时才留着）。
     rec.cleared = { key: 时间 }：家长在错题本点了「这道不算错」，挂在它最后一次错的那张纸上，重放到这张时直接彻底过关。
     all 时还带上 label / cat / first（第一次错）/ last（最近一次错）/ cleared，给错题本用 */
  function replay(recs, module, all) {
    var list = (recs || []).filter(function (r) { return inReview(r, module) && r.date && rated(r) })
      .sort(function (x, z) { return x.date < z.date ? -1 : x.date > z.date ? 1 : ratedAt(x) - ratedAt(z) })
    var st = {}
    list.forEach(function (r) {
      var wrong = {}
      ;(Array.isArray(r.wrong) ? r.wrong : []).forEach(function (k) { wrong[k] = 1 })
      var res = {}
      var info = {}
      var legacy = {} /* aoshuv：带题型的新纸，顺带推进同一课 12-02 以前留下的整课记录 */
      ;(r.items || []).forEach(function (it) {
        var k = reviewKey(r, it, module)
        if (!k) return
        if (wrong[it.key]) {
          res[k] = 'wrong'
          if (!info[k]) info[k] = []
          info[k].push(it)
        } else if (!res[k]) res[k] = 'ok'
        if (module === AOSHU_V && it.v && st[it.unit]) {
          if (wrong[it.key]) legacy[it.unit] = 'wrong'
          else if (!legacy[it.unit]) legacy[it.unit] = 'ok'
        }
      })
      Object.keys(legacy).forEach(function (u) {
        /* 错了：错的那种题型自己有记录接着排，整课这条不再要；对了：当作整课做对了一次 */
        if (legacy[u] === 'wrong') delete st[u]
        else if (!res[u]) res[u] = 'ok'
      })
      Object.keys(res).forEach(function (k) {
        var s = st[k]
        if (res[k] === 'wrong') {
          var n = { key: k, stage: 1, due: addDays(r.date, 1), n: (s ? s.n : 0) + 1, last: r.date }
          if (all) {
            var it = info[k][0]
            n.label = (it.label) || (s && s.label) || k
            if (it.cat) n.cat = it.cat
            n.first = s ? s.first : r.date
            n.items = (s && s.items ? s.items : []).concat(info[k].filter(function (x) { return x.stem }).map(function (x) {
              return { date: r.date, stem: x.stem, answer: x.answer, fig: !!x.fig }
            })).slice(-5)
          }
          st[k] = n
        } else if (s && s.stage && r.date >= s.due) {
          if (s.stage === 1) { s.stage = 2; s.due = addDays(r.date, REVIEW_GAP) }
          else if (s.stage === 2) { s.stage = 3; s.due = addDays(r.date, RECHECK_GAP); s.passed = r.date }
          else { s.stage = 0; s.due = ''; s.passed = r.date }
        }
      })
      if (r.cleared && typeof r.cleared === 'object') {
        Object.keys(r.cleared).forEach(function (ck) {
          /* 错题本按课点「不算错」：aoshuv 下这一课各题型的记录一起清 */
          var keys = module === AOSHU_V ? Object.keys(st).filter(function (k) { return k === ck || k.indexOf(ck + ':') === 0 }) : [ck]
          keys.forEach(function (k) {
            var s = st[k]
            if (!s || s.last && s.last > r.date) return
            s.stage = 0
            s.due = ''
            s.cleared = true
            s.passed = r.date
          })
        })
      }
    })
    var out = Object.keys(st).map(function (k) { return st[k] })
    if (!all) out = out.filter(function (s) { return s.stage > 0 })
    return out.sort(function (x, z) {
      return x.due < z.due ? -1 : x.due > z.due ? 1 : z.n - x.n
    })
  }

  /* → 全部还没彻底过关的 [{ key, stage（1 / 2 / 3）, due, n（错过几次） }]，到期早的在前、错得多的在前 */
  function reviewState(recs, module) {
    return replay(recs, module, false)
  }

  /* 错题本用：错过的全部（含彻底过关的 stage 0），带题面和日期，最近错的在前 */
  function reviewBook(recs, module) {
    var book = replay(recs, module, true)
    if (module === 'aoshu') byVariant(book, replay(recs, AOSHU_V, true))
    return book.sort(function (x, z) {
      return x.last < z.last ? 1 : x.last > z.last ? -1 : z.n - x.n
    })
  }

  /* 奥数错题本按课列，状态按「课 + 题型」定（2026-12-23）：综合卷是按题型排复习的，
     这一课别的题型做对了不能抵。只要有一种题型没过关，这课就没过关；open 是没过关的那几种 */
  function byVariant(book, vs) {
    book.forEach(function (e) {
      var mine = vs.filter(function (v) { return v.key === e.key || v.key.indexOf(e.key + ':') === 0 })
      if (!mine.length) return
      var open = mine.filter(function (v) { return v.stage === 1 || v.stage === 2 })
      var wait = mine.filter(function (v) { return v.stage === 3 })
      var by = open.length ? open : wait
      e.open = open.map(function (v) { return { key: v.key, stage: v.stage, due: v.due } })
      e.stage = by.length ? Math.min.apply(null, by.map(function (v) { return v.stage })) : 0
      e.due = by.map(function (v) { return v.due }).sort()[0] || ''
      var passed = mine.map(function (v) { return v.passed || '' }).sort().pop()
      if (open.length || !passed) delete e.passed
      else e.passed = passed
      if (e.stage) delete e.cleared
    })
  }

  /* 「这道不算错」：挂到这道题最后一次错的那张纸上（各纸各存一个同步键，不会被别的设备覆盖）。返回改过的纸，没找到返回 null */
  function clearWrong(store, recs, module, key, now) {
    var hit = null
    ;(recs || []).forEach(function (r) {
      if (!inReview(r, module) || !rated(r) || !Array.isArray(r.wrong)) return
      var has = (r.items || []).some(function (it) {
        return reviewKey(r, it, module) === key && r.wrong.indexOf(it.key) >= 0
      })
      if (has && (!hit || r.date > hit.date || (r.date === hit.date && ratedAt(r) > ratedAt(hit)))) hit = r
    })
    if (!hit) return null
    var rec = Object.assign({}, hit)
    rec.cleared = Object.assign({}, hit.cleared || {})
    rec.cleared[key] = now
    store.set(keyOf(rec.id), rec)
    return rec
  }

  /* 撤销「这道不算错」 */
  function unclearWrong(store, recs, module, key) {
    var out = null
    ;(recs || []).forEach(function (r) {
      if (!inReview(r, module) || !r.cleared || !r.cleared[key]) return
      var rec = Object.assign({}, r)
      rec.cleared = Object.assign({}, r.cleared)
      delete rec.cleared[key]
      store.set(keyOf(rec.id), rec)
      out = rec
    })
    return out
  }

  /* 今天（含）到期要复习的 key，最多 max 个。
     正好今天到期的（昨天刚错的、今天该复查的）先占位，再按最逾期的补：和识字一样，「错了第二天出」是硬承诺，
     不能被积压挤掉（识字 2026-11-18 站长实测踩过） */
  function reviewDue(recs, module, today, max, exclude) {
    var skip = {}
    ;(exclude || []).forEach(function (k) { skip[k] = 1 })
    var due = reviewState(recs, module).filter(function (s) { return s.due <= today && !skip[s.key] })
    var fresh = due.filter(function (s) { return s.due === today })
    var late = due.filter(function (s) { return s.due < today })
    return fresh.concat(late).slice(0, max == null ? 99 : max).map(function (s) { return s.key })
  }

  /* 口算到期的错题，按先后排好（2026-12-23）：平时和 reviewDue 一样；积压超过 BACKLOG 道时，
     这张纸的名额里留 3/8（8 道里 3 道）给等得最久的，新错的不能把它们一直挤在后面 */
  function kousuanDue(recs, today, count, exclude) {
    var due = reviewDue(recs, 'kousuan', today, 9999, exclude)
    if (due.length <= BACKLOG) return due
    var max = reviewQuota('kousuan', count, due.length)
    var freshN = reviewState(recs, 'kousuan').filter(function (s) { return s.due === today && due.indexOf(s.key) >= 0 }).length
    var first = Math.min(freshN, max - Math.round(max * 3 / 8))
    return due.slice(0, first).concat(due.slice(freshN), due.slice(first, freshN))
  }

  /* 今天印过的错题卷（ref.cuoti）上出过的 key：日常的纸不再拿它们复习，免得同一天出两遍 */
  function cuotiToday(recs, module, today) {
    var out = []
    ;(recs || []).forEach(function (r) {
      if (!inReview(r, module) || r.date !== today || !r.ref || !r.ref.cuoti) return
      ;(r.items || []).forEach(function (it) {
        var k = reviewKey(r, it, module)
        if (k && out.indexOf(k) < 0) out.push(k)
      })
    })
    return out
  }

  /* 奥数每课、每种题型最近一次上纸是哪天（打印了就算，打没打分都算，2026-12-02 站长定）。
     只看 before 之前的纸：今天印过的不算，免得印完再打开，今天这张卷自己变了脸。
     → { first: { 课: 最早那天 }, last: { 课: 最近那天, '课:题型': 最近那天 } } */
  function aoshuSeen(recs, before) {
    var first = {}
    var last = {}
    function put(m, k, d, early) {
      if (!m[k] || (early ? d < m[k] : d > m[k])) m[k] = d
    }
    ;(recs || []).forEach(function (r) {
      if (!r || r.module !== 'aoshu' || !r.date) return
      ;(r.items || []).forEach(function (it) {
        if (!it.unit) return
        put(first, it.unit, r.date, true) /* 第一次上纸可以是今天：今天刚学的新课 */
        if (before && r.date >= before) return
        put(last, it.unit, r.date)
        if (it.v) put(last, it.unit + ':' + it.v, r.date)
      })
    })
    return { first: first, last: last }
  }

  /* ---------- 口算薄弱题型（2026-11-29 第 3 期） ----------
     最近 14 天打过分的口算纸，按题型（kousuanCat）算错误率。某类做过 ≥ 10 道、错 ≥ 3 道、
     错误率 ≥ 15% 且至少是整体的 1.5 倍 → 算薄弱，最多两类，错误率高的在前 */
  var CAT_LABEL = { carry: '进位加', borrow: '退位减', plain: '不进位不退位', mul: '乘法', div: '除法', mixed: '连加连减和混合' }

  function kousuanCatStats(recs, today, days) {
    var from = addDays(today, -(days || 14))
    var cats = {}
    var total = 0
    var wrongAll = 0
    ;(recs || []).forEach(function (r) {
      if (!r || r.module !== 'kousuan' || !rated(r) || !r.date || r.date < from || r.date > today) return
      var w = {}
      ;(Array.isArray(r.wrong) ? r.wrong : []).forEach(function (k) { w[k] = 1 })
      ;(r.items || []).forEach(function (it) {
        var c = it.cat || 'mixed'
        var e = cats[c] || (cats[c] = { cat: c, label: CAT_LABEL[c] || c, done: 0, wrong: 0 })
        e.done++
        total++
        if (w[it.key]) { e.wrong++; wrongAll++ }
      })
    })
    var list = Object.keys(cats).map(function (c) {
      var e = cats[c]
      e.rate = e.done ? e.wrong / e.done : 0
      return e
    }).sort(function (a, b) { return b.rate - a.rate || b.wrong - a.wrong })
    return { total: total, wrong: wrongAll, rate: total ? wrongAll / total : 0, cats: list }
  }

  function kousuanWeak(recs, today) {
    var st = kousuanCatStats(recs, today, 14)
    return st.cats.filter(function (e) {
      return e.done >= 10 && e.wrong >= 3 && e.rate >= 0.15 && e.rate >= st.rate * 1.5
    }).slice(0, 2).map(function (e) { return e.cat })
  }

  /* 加练：薄弱题型在这张纸里补到三成（总题量不变）。pool 是同一设置下另出的一批候选题；
     keep 里的题（错题复习）不换，只换不是薄弱题型的普通题，从后往前换 */
  function boostWeak(questions, pool, weak, keep) {
    if (!weak || !weak.length || !questions.length) return questions
    var isWeak = function (q) { return weak.indexOf(kousuanCat(q)) >= 0 }
    var target = Math.floor(questions.length * 0.3)
    var have = questions.filter(isWeak).length
    if (have >= target) return questions
    var seen = {}
    questions.forEach(function (q) { seen[q.key] = 1 })
    var extra = (pool || []).filter(function (q) {
      if (seen[q.key] || !isWeak(q)) return false
      seen[q.key] = 1
      return true
    })
    var keepSet = {}
    ;(keep || []).forEach(function (k) { keepSet[k] = 1 })
    var out = questions.slice()
    for (var i = out.length - 1; i >= 0 && have < target && extra.length; i--) {
      if (keepSet[out[i].key] || isWeak(out[i])) continue
      out[i] = extra.shift()
      have++
    }
    return out
  }

  /* 兄弟题（错题卷用，日常复习仍出原题）：3 + 9 → 9 + 3、12 − 9、12 − 3；12 − 9 → 12 − 3、3 + 9、9 + 3；
     乘除同理。两步的、带余数的不出兄弟题 */
  function siblings(key) {
    var t = String(key).split(' ')
    if (t.length !== 3) return []
    var a = Number(t[0])
    var b = Number(t[2])
    var op = t[1]
    if (!(a >= 0) || !(b >= 0)) return []
    var out = []
    if (op === '+') out = [b + ' + ' + a, (a + b) + ' − ' + b, (a + b) + ' − ' + a]
    else if (op === '−' && a >= b) out = [a + ' − ' + (a - b), b + ' + ' + (a - b), (a - b) + ' + ' + b]
    else if (op === '×') out = [b + ' × ' + a, a && b ? (a * b) + ' ÷ ' + b : '', a && b ? (a * b) + ' ÷ ' + a : '']
    else if (op === '÷' && b > 0 && a % b === 0) out = [a + ' ÷ ' + (a / b), b + ' × ' + (a / b), (a / b) + ' × ' + b]
    var seen = {}
    seen[key] = 1
    return out.filter(function (k) {
      if (!k || seen[k]) return false
      seen[k] = 1
      return true
    })
  }

  /* 一张纸放几道复习题：口算 20 道里最多 5 道（四分之一）；奥数综合复习卷每 5 道里最多 3 道（2026-12-02 站长定）。
     口算到期的（due）积压超过 10 道时放到四成：20 道里 8 道，消下去自动回到 5 道（2026-12-23 站长定） */
  var BACKLOG = 10
  function reviewQuota(module, count, due) {
    var n = Number(count) || 0
    if (module === 'aoshu') return Math.floor(n * 3 / 5)
    if (due > BACKLOG) return Math.max(n >= 4 ? 1 : 0, Math.floor(n * 2 / 5))
    return Math.min(MUST_MAX, Math.max(n >= 4 ? 1 : 0, Math.floor(n / 4)))
  }

  /* ---------- 奥数 ---------- */

  function addTo(arr, v) {
    if (arr.indexOf(v) < 0) arr.push(v)
  }
  function drop(arr, v) {
    var i = arr.indexOf(v)
    if (i >= 0) arr.splice(i, 1)
  }

  /* 三档作用到「已学」与「待复习」：会了 → 标已学、移出待复习；一般 → 标已学 + 进待复习；
     不会 → 不动已学（不删以前标的）、建议再练（今天页）；点过错题的课一律进待复习。不改入参 */
  function aoshuApply(state, unitRatings, wrongTopics) {
    var learned = (state.learned || []).slice()
    var due = (state.due || []).slice()
    Object.keys(unitRatings || {}).forEach(function (id) {
      var lv = unitRatings[id]
      if (lv === 'good') {
        addTo(learned, id)
        drop(due, id)
      } else if (lv === 'ok') {
        addTo(learned, id)
        addTo(due, id)
      }
    })
    ;(wrongTopics || []).forEach(function (id) { addTo(due, id) })
    return { learned: learned, due: due }
  }

  function aoshuDiff(before, after) {
    function minus(x, y) { return x.filter(function (v) { return y.indexOf(v) < 0 }) }
    return {
      learnedAdded: minus(after.learned, before.learned),
      dueAdded: minus(after.due, before.due),
      dueRemoved: minus(before.due, after.due)
    }
  }

  /* 撤回上一次作用（改档时先撤回再重新作用，不叠加） */
  function aoshuRevert(state, applied) {
    var learned = (state.learned || []).slice()
    var due = (state.due || []).slice()
    if (applied) {
      ;(applied.learnedAdded || []).forEach(function (id) { drop(learned, id) })
      ;(applied.dueAdded || []).forEach(function (id) { drop(due, id) })
      ;(applied.dueRemoved || []).forEach(function (id) { addTo(due, id) })
    }
    return { learned: learned, due: due }
  }

  /* ---------- 新学的课自动进综合卷（2026-12-23 站长定） ----------
     综合卷的范围存在奥数页设置里（reviewTopics，逗号分隔）。勾过范围以后，新标「已学」的课自动加进去；
     没勾过的（空）不动：那时今天页拿全部已学的课出。家长亲手去掉的不会加回来——只在「刚变成已学」时加一次。
     当天定死的那张不跟着换：自动变动的课记在 composite-day 的 grew 里，认卷时不算它们（compositeMatch） */
  var AOSHU_SET = 'sumsum:aoshu:v1'
  var AOSHU_DAY = 'sumsum:aoshu:composite-day:v1'

  function topicsOf(v) {
    return String(v || '').split(',').filter(Boolean)
  }
  function noteGrew(store, ids) {
    var f = store.get(AOSHU_DAY)
    if (!ids.length || !f || typeof f !== 'object' || !f.sig) return
    var grew = arr(f.grew)
    ids.forEach(function (id) { addTo(grew, id) })
    store.set(AOSHU_DAY, Object.assign({}, f, { grew: grew }))
  }
  /* 加进 / 拿出范围，返回真正变了的课 */
  function changeScope(store, ids, add) {
    var s = store.get(AOSHU_SET)
    var scope = topicsOf(s && s.reviewTopics)
    var hit = scope.length ? (ids || []).filter(function (id) { return (scope.indexOf(id) < 0) === add }) : []
    /* 拿出后一课不剩就不拿：空范围的意思是「全部已学的课」 */
    if (!add && hit.length >= scope.length) hit = []
    if (hit.length) {
      var next = add ? scope.concat(hit) : scope.filter(function (id) { return hit.indexOf(id) < 0 })
      store.set(AOSHU_SET, Object.assign({}, s, { reviewTopics: next.join(',') }))
    }
    noteGrew(store, ids || [])
    return hit
  }
  function scopeAdd(store, ids) { return changeScope(store, ids, true) }
  function scopeDrop(store, ids) { return changeScope(store, ids, false) }

  /* 综合卷的签名 [难度, 题量, 范围, 去掉的题型]：和定死的那张比，自动变动的课不算 */
  function compositeMatch(frozen, sig) {
    if (!frozen || !frozen.sig) return false
    if (frozen.sig === sig) return true
    var grew = arr(frozen.grew)
    if (!grew.length) return false
    function plain(t) {
      try {
        var a = JSON.parse(t)
        a[2] = topicsOf(a[2]).filter(function (id) { return grew.indexOf(id) < 0 }).sort().join(',')
        return JSON.stringify(a)
      } catch (e) { return t }
    }
    return plain(frozen.sig) === plain(sig)
  }

  /* ---------- 保存打分（打分页用） ---------- */

  var AOSHU_LEARNED = 'sumsum:aoshu:learned:v1'
  var AOSHU_DUE = 'sumsum:aoshu:review-due:v1'

  function arr(v) {
    return Array.isArray(v) ? v.slice() : []
  }

  /*
   * 保存一张纸的打分并作用到板块进度。levels: { 单位 key: { level, auto } }，wrong: 点过的错题 key。
   * 改档时先撤回上一次的作用再重新作用，不叠加。
   * 口算不在这里作用：出下一张时读最近一次打分（kousuanNext）。返回写好的记录。
   */
  function saveRating(store, rec, levels, wrong, now) {
    rec = Object.assign({}, rec)
    var rating = {}
    Object.keys(levels).forEach(function (u) {
      var l = levels[u]
      if (l && (l.level === 'good' || l.level === 'ok' || l.level === 'bad')) {
        rating[u] = { level: l.level, auto: !!l.auto, at: now }
      }
    })
    rec.rating = rating
    rec.wrong = Array.isArray(wrong) ? wrong.slice() : []
    delete rec.skipped

    if (rec.module === 'aoshu') {
      var state = { learned: arr(store.get(AOSHU_LEARNED)), due: arr(store.get(AOSHU_DUE)) }
      var base = aoshuRevert(state, rec.applied)
      var unitOf = {}
      ;(rec.items || []).forEach(function (it) { unitOf[it.key] = it.unit })
      var wrongTopics = []
      rec.wrong.forEach(function (k) { if (unitOf[k]) addTo(wrongTopics, unitOf[k]) })
      var lv = {}
      Object.keys(rating).forEach(function (u) { lv[u] = rating[u].level })
      var next = aoshuApply(base, lv, wrongTopics)
      store.set(AOSHU_LEARNED, next.learned)
      store.set(AOSHU_DUE, next.due)
      var was = rec.applied || {}
      rec.applied = aoshuDiff(base, next)
      /* 这次打分新学会的课自动进综合卷。改分：还是学会了 → 范围不动（家长可能刚亲手去掉）；变成没学会 → 当时加的拿出来 */
      var before = arr(was.learnedAdded)
      var kept = rec.applied.learnedAdded.filter(function (id) { return before.indexOf(id) >= 0 })
      scopeDrop(store, arr(was.scopeAdded).filter(function (id) { return kept.indexOf(id) < 0 }))
      rec.applied.scopeAdded = arr(was.scopeAdded).filter(function (id) { return kept.indexOf(id) >= 0 })
        .concat(scopeAdd(store, rec.applied.learnedAdded.filter(function (id) { return kept.indexOf(id) < 0 })))
    }

    store.set(keyOf(rec.id), rec)
    return rec
  }

  /* 本机全部纸记录（坏的跳过） */
  function records(store) {
    return store.keys().filter(isSheetKey).map(function (k) {
      return parse(store.getString(k))
    }).filter(Boolean)
  }

  /* 某板块「最近一次打完分、而且之后还没打印过新纸」的记录：下一张按它调；
     打印了新纸就算用过了，不会一直重复同一批错题 */
  function lastRatedUnused(recs, module) {
    var mine = recs.filter(function (r) { return r.module === module })
    var best = null
    mine.forEach(function (r) {
      if (rated(r) && (!best || ratedAt(r) > ratedAt(best))) best = r
    })
    if (!best) return null
    var t = ratedAt(best)
    var printedAfter = mine.some(function (r) { return r.id !== best.id && (r.printedAt || 0) > t })
    return printedAfter ? null : best
  }

  root.SumSum = root.SumSum || {}
  root.SumSum.sheetsCore = {
    records: records,
    AOSHU_LEARNED: AOSHU_LEARNED,
    AOSHU_DUE: AOSHU_DUE,
    saveRating: saveRating,
    submit: submit,
    levelsFor: levelsFor,
    pinyinResults: pinyinResults,
    pinyinSyllables: pinyinSyllables,
    wrongItemKey: wrongItemKey,
    lastRatedUnused: lastRatedUnused,
    reviewState: reviewState,
    reviewBook: reviewBook,
    clearWrong: clearWrong,
    unclearWrong: unclearWrong,
    reviewDue: reviewDue,
    kousuanDue: kousuanDue,
    scopeAdd: scopeAdd,
    scopeDrop: scopeDrop,
    compositeMatch: compositeMatch,
    aoshuSeen: aoshuSeen,
    AOSHU_V: AOSHU_V,
    cuotiToday: cuotiToday,
    kousuanCatStats: kousuanCatStats,
    kousuanWeak: kousuanWeak,
    boostWeak: boostWeak,
    siblings: siblings,
    CAT_LABEL: CAT_LABEL,
    slim: slim,
    KEEP_RATED_DAYS: KEEP_RATED_DAYS,
    RECHECK_GAP: RECHECK_GAP,
    reviewQuota: reviewQuota,
    addDays: addDays,
    aoshuApply: aoshuApply,
    aoshuDiff: aoshuDiff,
    aoshuRevert: aoshuRevert,
    ratedAt: ratedAt,
    levelOf: levelOf,
    kousuanCat: kousuanCat,
    kousuanItems: kousuanItems,
    kousuanNext: kousuanNext,
    kousuanUpgrade: kousuanUpgrade,
    PREFIX: PREFIX,
    KEEP_DAYS: KEEP_DAYS,
    MODULE_KIND: MODULE_KIND,
    MODULE_LABEL: MODULE_LABEL,
    PRACTICE: PRACTICE,
    isPractice: isPractice,
    makeId: makeId,
    validId: validId,
    keyOf: keyOf,
    isSheetKey: isSheetKey,
    newRecord: newRecord,
    parse: parse,
    lastTouched: lastTouched,
    staleKeys: staleKeys,
    levelFromWrong: levelFromWrong,
    rated: rated,
    isDone: isDone,
    resultText: resultText,
    prevDate: prevDate,
    shiziDone: shiziDone,
    pending: pending,
    history: history
  }
})(typeof window !== 'undefined' ? window : globalThis)
