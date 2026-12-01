/**
 * 奥数讲解视频看到哪儿（2026-12-01 站长要在后台看播放情况）。
 * 记在当前孩子的 sumsum:aoshu:videos:v1（跟着账号同步，多孩子各记各的）：
 *   { <课 id>: { n: 开始播放几次, first: 第一次播放, last: 最近一次, max: 最远看到百分之几, done: 看完没有 } }
 * 看到 90% 以上就算看完（片尾常有几秒结束画面）。纯函数部分 tools/check-video-log.js 校验。
 */
;(function (root) {
  'use strict'

  var KEY = 'sumsum:aoshu:videos:v1'
  var DONE_AT = 90
  var MAX_IDS = 200

  function clean(log) { return log && typeof log === 'object' && !Array.isArray(log) ? log : {} }
  function copy(log) {
    var out = {}
    Object.keys(clean(log)).forEach(function (k) { out[k] = log[k] })
    return out
  }

  /* 按下播放（同一次打开页面只算一次，调用方管） */
  function start(log, id, now) {
    var out = copy(log)
    var e = out[id] || { n: 0, first: now, last: now, max: 0, done: false }
    out[id] = { n: (e.n || 0) + 1, first: e.first || now, last: now, max: e.max || 0, done: !!e.done }
    var ids = Object.keys(out)
    if (ids.length > MAX_IDS) { /* 防御：只留最近的 */
      ids.sort(function (a, b) { return (out[a].last || 0) - (out[b].last || 0) })
      ids.slice(0, ids.length - MAX_IDS).forEach(function (k) { delete out[k] })
    }
    return out
  }

  /* 看到百分之几：只往前记，变化不到 10 个点不写（少写本机存储、少同步）。返回 null 表示不用写 */
  function progress(log, id, pct, now) {
    pct = Math.max(0, Math.min(100, Math.floor(pct)))
    var e = clean(log)[id]
    if (!e) return null
    var done = e.done || pct >= DONE_AT
    if (pct < (e.max || 0) + 10 && done === !!e.done) return null
    var out = copy(log)
    out[id] = { n: e.n || 1, first: e.first || now, last: now, max: Math.max(e.max || 0, pct), done: done }
    return out
  }

  /* 接到一个 <video> 上：第一次 play 记一次开始，播放中记进度，播完记 100 */
  function attach(video, id) {
    var S = root.SumSum
    if (!video || !id || !S || !S.store) return
    var started = false
    function save(next) { if (next) S.store.set(KEY, next) }
    video.addEventListener('play', function () {
      if (started) return
      started = true
      save(start(S.store.get(KEY), id, Date.now()))
    })
    video.addEventListener('timeupdate', function () {
      if (!started || !video.duration) return
      save(progress(S.store.get(KEY), id, video.currentTime / video.duration * 100, Date.now()))
    })
    video.addEventListener('ended', function () {
      if (started) save(progress(S.store.get(KEY), id, 100, Date.now()))
    })
  }

  var api = { KEY: KEY, DONE_AT: DONE_AT, start: start, progress: progress, attach: attach }
  if (typeof module !== 'undefined' && module.exports) module.exports = api
  root.SumSum = root.SumSum || {}
  root.SumSum.videoLog = api
})(typeof window !== 'undefined' ? window : globalThis)
