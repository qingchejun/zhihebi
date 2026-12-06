/**
 * 数独游戏页（/shudu）的讲解视频（2026-12-06 站长定）：「数独技巧」框里放奥数「数独」这一课的视频，谁都能免费看。
 * 页面里先是一条链接（没脚本时点了去奥数页那一课）；这里换成封面卡片，点了就地展开播放器（章节、倍速、放大播放）。
 * 视频本体走 /v/aoshu/…，服务器把这一个放开了（functions/v FREE_VIDEO_IDS）。
 */
;(function (root) {
  'use strict'
  var doc = root.document
  var S = root.SumSum || {}

  var PLAY_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>'
  var BIG_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>'

  function durText(dur) {
    var p = String(dur).split(':')
    return Number(p[0]) + ' 分 ' + Number(p[1]) + ' 秒'
  }

  /* 章节里挑「第一招 · 缺几填几」这种，拼成一句「三招：缺几填几、宫排除、唯一余数」 */
  function movesText(ch) {
    var names = (ch || []).map(function (c) { return c[1] }).filter(function (t) { return /^第.招 · /.test(t) })
      .map(function (t) { return t.replace(/^第.招 · /, '') })
    var n = ['', '一', '两', '三', '四', '五'][names.length] || String(names.length)
    return names.length ? n + '招：' + names.join('、') : ''
  }

  function init(box) {
    var V = S.aoshuVideos
    var VP = S.videoPlayer
    var id = box.getAttribute('data-guide-video')
    var v = V && V.of(id)
    if (!v || !VP) return /* 登记表里没有：留着那条链接 */
    var big = false
    var moves = movesText(v.chapters)

    /* 文字来自视频登记表，没有用户输入 */
    box.innerHTML =
      '<button type="button" class="gv-card" data-act="open">' +
        '<span class="gv-thumb">' + (v.poster ? '<img src="' + v.poster + '" alt="" loading="lazy">' : '') +
          '<span class="gv-play">' + PLAY_SVG + '</span></span>' +
        '<span class="gv-text"><b>看讲解视频</b>' +
          '<span>' + durText(v.dur) + (moves ? ' · ' + moves : '') + '</span>' +
          '<span class="gv-free">免费看，不用登录</span></span>' +
      '</button>'

    function setBig(on) {
      var vb = box.querySelector('.video-box')
      if (!vb) return
      big = on
      vb.classList.toggle('is-big', on)
      doc.body.classList.toggle('video-big', on)
    }

    function open() {
      box.innerHTML =
        '<div class="video-box">' +
          '<div class="video-top"><span>数独 · 讲解视频</span>' +
            '<button type="button" class="btn" data-act="small">收起（Esc）</button></div>' +
          '<video controls preload="metadata" playsinline' + (v.poster ? ' poster="' + v.poster + '"' : '') + ' src="' + v.src + '"></video>' +
          VP.chaptersHTML(v.chapters) +
          VP.rateHTML() +
          '<p class="video-foot">视频只在屏幕上播放，不会打印。</p>' +
        '</div>' +
        '<button type="button" class="btn btn-sm gv-big" data-act="big">' + BIG_SVG + '放大播放（给孩子看）</button>'
      var video = box.querySelector('video')
      VP.attachChapters(box)
      VP.attachRate(box)
      /* 登录了就记看到哪儿（和奥数页同一份记录，站长后台能看） */
      if (root.__SUMSUM_PLAN && S.videoLog) S.videoLog.attach(video, id)
      var p = video.play()
      if (p && p.catch) p.catch(function () {})
    }

    box.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-act]')
      if (!b) return
      var act = b.getAttribute('data-act')
      if (act === 'open') open()
      else setBig(act === 'big')
    })
    doc.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && big) setBig(false)
    })
  }

  function boot() { Array.prototype.forEach.call(doc.querySelectorAll('[data-guide-video]'), init) }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot)
  else boot()
})(window)
