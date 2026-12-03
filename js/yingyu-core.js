/* 英语单词（/yingyu）的规则：纯函数、无 DOM，tools/check-yingyu.js 测。
 * 设计见 docs/superpowers/specs/2026-12-03-yingyu-design.md。
 *
 * 每个词两条线各记一条：ting（听懂：听音选图 / 听音选单词）、shuo（会说：看图说单词，只有有图的词才有）。
 * 记录 { lv, due, n, first, out }：答对升一档（第 1 档隔 3 天、第 2 档隔 10 天、第 3 次答对毕业），
 * 答错回第 0 档、明天再考、错次 n +1。四选一有 1/4 蒙对的概率，所以要连对 3 次（比识字多一档）。
 *
 * 一天一组（day）：{ date, pos, items:[{ type, id, again? }], onlyReview? }，组好就冻住（存起来），刷新不变。
 * type：ting / shuo = 复习；new = 新词卡（只看不记分）；quiz = 新词小测（记 ting 那条线）。 */
(function (root) {
  'use strict'
  var SumSum = root.SumSum = root.SumSum || {}

  var GAPS = [3, 10] /* 第 1 档、第 2 档之后隔几天；第 3 次答对毕业 */
  var DONE_LV = GAPS.length + 1

  function addDays(date, n) {
    var p = String(date).split('-').map(Number)
    var d = new Date(Date.UTC(p[0], p[1] - 1, p[2] + n))
    return d.toISOString().slice(0, 10)
  }

  function today(now) {
    var d = now || new Date()
    function two(x) { return (x < 10 ? '0' : '') + x }
    return d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate())
  }

  /* 一条记录答了一次之后的样子（不改传进来的对象） */
  function grade(rec, ok, date) {
    var r = rec || {}
    var out = { lv: 0, due: null, n: r.n || 0, first: r.first || date, last: date }
    if (ok) {
      var lv = (r.out ? 0 : (r.lv || 0)) + 1
      if (lv >= DONE_LV) { out.lv = DONE_LV; out.out = true }
      else { out.lv = lv; out.due = addDays(date, GAPS[lv - 1]) }
    } else {
      out.n = (r.n || 0) + 1
      out.due = addDays(date, 1)
    }
    return out
  }

  /* 确定的伪随机（同一个种子结果一样：同一天组卷、同一道题的选项刷新不变） */
  function rng(seed) {
    var h = 2166136261
    var s = String(seed)
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) }
    return function () {
      h += 0x6D2B79F5
      var t = h
      t = Math.imul(t ^ (t >>> 15), t | 1)
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
  }
  function shuffle(list, seed) {
    var a = list.slice()
    var r = rng(seed)
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(r() * (i + 1))
      var t = a[i]; a[i] = a[j]; a[j] = t
    }
    return a
  }

  function byId(data) {
    var m = {}
    data.words.forEach(function (w, k) { m[w.id] = { w: w, k: k } })
    return m
  }

  /* 到期的复习：先到期早的、再错得多的、再按词表顺序 */
  function dueItems(data, words, date) {
    var idx = byId(data)
    var ting = [], shuo = []
    Object.keys(words).forEach(function (id) {
      var e = words[id]
      if (!idx[id]) return
      if (e.ting && !e.ting.out && e.ting.due && e.ting.due <= date) ting.push({ type: 'ting', id: id, r: e.ting })
      /* 会说：有图、听懂到了第 1 档以上（或已毕业）的词才开始考；没有会说记录的算今天到期 */
      var heard = e.ting && (e.ting.out || e.ting.lv >= 1)
      if (idx[id].w.pic && heard) {
        var s = e.shuo
        if (!s) shuo.push({ type: 'shuo', id: id, r: { due: date, n: 0 } })
        else if (!s.out && s.due && s.due <= date) shuo.push({ type: 'shuo', id: id, r: s })
      }
    })
    function cmp(a, b) {
      if (a.r.due !== b.r.due) return a.r.due < b.r.due ? -1 : 1
      if ((b.r.n || 0) !== (a.r.n || 0)) return (b.r.n || 0) - (a.r.n || 0)
      return idx[a.id].k - idx[b.id].k
    }
    ting.sort(cmp)
    shuo.sort(cmp)
    return ting.concat(shuo).map(function (x) { return { type: x.type, id: x.id } })
  }

  /* 组一天：复习（上限 cap）→ 新词卡 → 新词小测（顺序打乱）。复习满了当天不出新词 */
  function buildDay(data, words, settings, date) {
    var cap = settings.cap || 25
    var per = settings.perDay == null ? 4 : settings.perDay
    var due = dueItems(data, words, date)
    var items = due.slice(0, cap)
    var onlyReview = due.length >= cap
    if (!onlyReview && per > 0) {
      var fresh = []
      for (var i = 0; i < data.words.length && fresh.length < per; i++) {
        var id = data.words[i].id
        if (!words[id] || !words[id].ting) fresh.push(id)
      }
      fresh.forEach(function (id) { items.push({ type: 'new', id: id }) })
      shuffle(fresh, date + ':quiz').forEach(function (id) { items.push({ type: 'quiz', id: id }) })
    }
    var day = { date: date, pos: 0, items: items }
    if (onlyReview) day.onlyReview = true
    return day
  }

  function copy(o) { return JSON.parse(JSON.stringify(o)) }

  /* 第 i 题答完（新词卡 ok 无意义）。返回新的 { day, words }，不改传进来的 */
  function answer(day, words, i, ok, date) {
    var d = copy(day)
    var w = copy(words || {})
    var it = d.items[i]
    d.pos = Math.max(d.pos, i + 1)
    if (!it || it.type === 'new') return { day: d, words: w }
    if (it.again) return { day: d, words: w } /* 小测答错后的再考一遍：只为当场记住，不再记分 */
    var line = it.type === 'shuo' ? 'shuo' : 'ting'
    var e = w[it.id] = w[it.id] || {}
    e[line] = grade(e[line], ok, date)
    if (!ok && it.type === 'quiz') d.items.push({ type: 'quiz', id: it.id, again: true })
    return { day: d, words: w }
  }

  /* 四个选项：答案 + 三个同类（有图配有图、没图配没图）。挑干扰项的先后：
   * 同主题优先（颜色配颜色，逼孩子分清）；再优先学过的、学过的前面的词；没学过的挑离得近的
   * （2026-12-03 站长试用：第一天考 to，选项里冒出 Unit 4 的 worry，孩子根本没见过）。顺序由种子定 */
  function options(data, words, id, seed) {
    var idx = byId(data)
    var me = idx[id].w
    var n = data.words.length
    var front = idx[id].k
    Object.keys(words || {}).forEach(function (k) { if (idx[k] && idx[k].k > front) front = idx[k].k })
    var pool = data.words.filter(function (w) { return w.id !== id && w.pic === me.pic && w.en !== me.en })
    var r = rng(seed + ':' + id)
    function rank(w) {
      var k = idx[w.id].k
      var seen = words && words[w.id] ? 0 : k <= front ? 0.5 : 1 + (k - front) / n
      return (w.topic === me.topic ? 0 : 2) + seen + r() * 0.3
    }
    var picked = pool.map(function (w) { return { id: w.id, s: rank(w) } })
      .sort(function (a, b) { return a.s - b.s }).slice(0, 3).map(function (x) { return x.id })
    return shuffle(picked.concat([id]), seed + ':pos:' + id)
  }

  SumSum.yingyuCore = { GAPS: GAPS, addDays: addDays, today: today, grade: grade, buildDay: buildDay,
    dueItems: dueItems, answer: answer, options: options, shuffle: shuffle }
})(typeof window !== 'undefined' ? window : globalThis)
