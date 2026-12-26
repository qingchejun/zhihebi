/**
 * 今天页「日常清单 + 一键打印」的规则（2026-12-23 站长定，见 docs/superpowers/specs/2026-12-23-today-print-list-design.md）。
 * 纯函数、无 DOM：清单存取、当天份数、答案开关、打印顺序、交给各板块页的设置。画页面和出纸在 js/today.js。
 *
 * 两个键，都是每个孩子各一份（js/store.js 按当前孩子换键名）、跟账号同步：
 *   sumsum:today:list:v1  日常清单 { order: 十样的先后, on: 平时打的, ans: { 板块: 印不印答案 } }，天天沿用
 *   sumsum:today:day:v1   当天的   { d, n: 份数, roll: 重新生成过几次, printed: 打过的 }，换一天就作废
 * 种子不存：由日期、孩子、板块、重新生成的次数算出来，刷新、换设备看到的都是同一张。
 */
;(function (root) {
  'use strict'

  var LIST_KEY = 'sumsum:today:list:v1'
  var DAY_KEY = 'sumsum:today:day:v1'
  var MAX = 6

  /* game：默认不印答案；member：免费版不能打；settings：板块页的设置模块名（换种子用） */
  var ITEMS = {
    pinyin: { name: '拼音', page: '/pinyin' },
    aoshu: { name: '奥数综合', page: '/aoshu', member: true },
    kousuan: { name: '口算', page: '/kousuan', settings: 'settings' },
    shizi: { name: '识字', page: '/shizi', set: '/shizi?tab=review' /* 去改设置：手机上 /shizi 默认进识字卡，设置在复习里 */, noAns: true },
    migong: { name: '迷宫', page: '/migong', game: true, settings: 'migongSettings' },
    shudu: { name: '数独', page: '/shudu', game: true, settings: 'shuduSettings' },
    huochai: { name: '火柴', page: '/huochai', game: true, settings: 'huochaiSettings' },
    zuoyou: { name: '左右', page: '/zuoyou', game: true, settings: 'zuoyouSettings' },
    mima: { name: '密码', page: '/mima', game: true, settings: 'mimaSettings' },
    zhizhi: { name: '数织', page: '/zhizhi', game: true, settings: 'zhizhiSettings' }
  }
  var ALL = Object.keys(ITEMS)
  var DEFAULT_ON = ['pinyin', 'aoshu', 'kousuan', 'migong']

  function isObj(v) { return !!v && typeof v === 'object' && !Array.isArray(v) }
  function known(list) {
    return list.filter(function (k, i) { return ALL.indexOf(k) >= 0 && list.indexOf(k) === i })
  }

  /* ---------- 日常清单 ---------- */

  /* base：没配过清单时开哪几样（新用户只开两样，js/newcomer.js starter）；不给就是老默认 */
  function read(raw, free, base) {
    var ok = isObj(raw) && Array.isArray(raw.order) && Array.isArray(raw.on)
    var order = known(ok ? raw.order : ALL)
    ALL.forEach(function (k) { if (order.indexOf(k) < 0) order.push(k) })
    var ans = {}
    if (ok && isObj(raw.ans)) ALL.forEach(function (k) { if (typeof raw.ans[k] === 'boolean') ans[k] = raw.ans[k] })
    return { order: order, on: known(ok ? raw.on : base || DEFAULT_ON), ans: ans, free: !!free }
  }
  /* 免费版打不了的（奥数综合）：不出，勾选留着，开通会员后接着用 */
  function locked(cfg, k) { return cfg.free && !!ITEMS[k].member }
  function active(cfg) {
    return cfg.order.filter(function (k) { return cfg.on.indexOf(k) >= 0 && !locked(cfg, k) })
  }
  function toggle(cfg, k, on) {
    var list = cfg.on.filter(function (x) { return x !== k })
    if (on) list.push(k)
    return Object.assign({}, cfg, { on: list })
  }
  function move(cfg, k, step) {
    var i = cfg.order.indexOf(k)
    var j = i + step
    if (i < 0 || j < 0 || j >= cfg.order.length) return cfg
    var order = cfg.order.slice()
    order.splice(i, 1)
    order.splice(j, 0, k)
    return Object.assign({}, cfg, { order: order })
  }

  function hasAns(k) { return !ITEMS[k].noAns }
  function ansOn(cfg, k) {
    return hasAns(k) && (typeof cfg.ans[k] === 'boolean' ? cfg.ans[k] : !ITEMS[k].game)
  }
  function setAns(cfg, k, on) {
    var ans = Object.assign({}, cfg.ans)
    ans[k] = !!on
    return Object.assign({}, cfg, { ans: ans })
  }

  /* ---------- 当天 ---------- */

  function readDay(raw, today) {
    if (!isObj(raw) || raw.d !== today) return { d: today, n: {}, roll: {}, printed: {} }
    return { d: today, n: isObj(raw.n) ? raw.n : {}, roll: isObj(raw.roll) ? raw.roll : {}, printed: isObj(raw.printed) ? raw.printed : {} }
  }
  function num(day, k) {
    var n = day.n[k]
    return n >= 0 && n <= MAX ? Math.floor(n) : 1
  }
  function withKey(day, part, k, v) {
    var o = Object.assign({}, day[part])
    if (v === undefined) delete o[k]
    else o[k] = v
    var out = Object.assign({}, day)
    out[part] = o
    return out
  }
  function setNum(day, k, n) {
    return withKey(day, 'n', k, Math.max(0, Math.min(MAX, Math.floor(Number(n)) || 0)))
  }
  function using(cfg, day) {
    return active(cfg).filter(function (k) { return num(day, k) > 0 })
  }
  function rollOf(day, k) { return day.roll[k] > 0 ? Math.floor(day.roll[k]) : 0 }
  function reroll(day, k) {
    return withKey(withKey(day, 'roll', k, rollOf(day, k) + 1), 'printed', k, undefined)
  }
  function markPrinted(day, ks) {
    return ks.reduce(function (out, k) { return withKey(out, 'printed', k, true) }, day)
  }

  /* 1 ~ 999999999（各板块设置里种子的范围） */
  function seed(today, kid, k, roll) {
    var h = 2166136261
    var text = [today, kid, k, roll].join('|')
    for (var i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619) >>> 0
    h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0
    return ((h ^ (h >>> 13)) >>> 0) % 999999999 + 1
  }

  /* ---------- 打印 ---------- */

  /* 按人排：第 1 个孩子的整套，再第 2 个的……；答案只印一份，全放最后。onceOf(k) = 这一样有几页答案 */
  function jobs(cfg, day, onceOf) {
    var use = using(cfg, day)
    var out = []
    for (var c = 1; c <= MAX; c++) {
      use.forEach(function (k) { if (num(day, k) >= c) out.push({ k: k, copy: c, of: num(day, k) }) })
    }
    use.forEach(function (k) { if (ansOn(cfg, k) && onceOf(k)) out.push({ k: k, ans: true }) })
    return out
  }
  /* sizes：{ 板块: { work: 题目几页, once: 答案几页 } } */
  function pages(cfg, day, sizes) {
    function size(k) { return sizes[k] || { work: 0, once: 0 } }
    return jobs(cfg, day, function (k) { return size(k).once }).reduce(function (t, j) {
      return t + (j.ans ? size(j.k).once : size(j.k).work)
    }, 0)
  }

  /* ---------- 交给板块页（藏在页面里的）的设置：家长在板块里调好的难度、题量沿用，只盖掉下面几项 ---------- */

  /* 口算 2026-12-23 站长定：每行 2 题、每页 20 题，10 行撑满一页。口算页的默认也是这样，但口算页可以自己改，今天页固定 */
  var KOUSUAN = { count: 20, columns: 2, paper: 'portrait' }
  var STORE_KEY = { kousuan: 'sumsum:settings:v1' }
  function storeKey(k) { return STORE_KEY[k] || 'sumsum:' + k + ':v1' }

  /* 去掉暂不出题的课（js/aoshu-topics.js PAUSED） */
  function inUse(ids) {
    var A = root.SumSum.aoshu
    return ids.filter(function (id) { return id && !(A && A.isPaused && A.isPaused(id)) })
  }

  /* stored：{ 键: 板块现在存着的设置 }；learned：学过的奥数课 */
  function overlay(k, stored, learned) {
    if (k === 'pinyin') return {}
    var key = storeKey(k)
    var base = isObj(stored[key]) ? stored[key] : {}
    var set = { copies: 1 }
    if (hasAns(k)) set.answerPage = true /* 答案总是先出好，印不印看清单 */
    if (k === 'kousuan') Object.assign(set, KOUSUAN)
    if (k === 'aoshu') {
      set.lessonPage = false
      set.practicePage = true
      /* 范围里只剩暂不出题的课，等于没勾 */
      if (!inUse(String(base.reviewTopics || '').split(',')).length) set.reviewTopics = inUse(learned).join(',')
    }
    var out = {}
    out[key] = Object.assign({}, base, set)
    return out
  }

  /* embed=1：中间层不加访问统计，离线缓存单独存（sw.js） */
  function src(k, ao) {
    var url = ITEMS[k].page + '?embed=1'
    if (k !== 'aoshu') return url
    return isLesson(ao) ? url + '&topic=' + encodeURIComponent(ao.first) + '&review=false' : url + '&review=true'
  }
  /* 奥数一课都没学过、也没勾过范围：先出第 1 课 */
  function isLesson(ao) { return !ao.learned.length && !ao.scope }

  root.SumSum = root.SumSum || {}
  root.SumSum.todayList = {
    LIST_KEY: LIST_KEY, DAY_KEY: DAY_KEY, MAX: MAX, ITEMS: ITEMS,
    read: read, locked: locked, active: active, toggle: toggle, move: move,
    hasAns: hasAns, ansOn: ansOn, setAns: setAns,
    readDay: readDay, num: num, setNum: setNum, using: using, rollOf: rollOf, reroll: reroll, markPrinted: markPrinted, seed: seed,
    jobs: jobs, pages: pages, storeKey: storeKey, overlay: overlay, inUse: inUse, src: src, isLesson: isLesson
  }
})(typeof window !== 'undefined' ? window : globalThis)
