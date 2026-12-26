/**
 * 讲解视频播放器的零件（2026-12-06 从 js/aoshu-main.js 拆出来）：章节按钮、倍速按钮。
 * 奥数页（aoshu-main.js）和数独游戏页（shudu-video.js）共用，样式在 css/video.css。
 * 依赖 SumSum.store（倍速按孩子记住）。
 */
;(function (root) {
  'use strict'
  var S = root.SumSum = root.SumSum || {}

  /* 章节（2026-12-04）：视频下面一排按钮，点了跳到那一段接着放；正在放的那段高亮。章节来自视频登记表，没有用户输入 */
  function mmss(t) {
    return Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0')
  }
  function chaptersHTML(ch) {
    if (!ch || ch.length < 2) return ''
    return '<div class="video-ch" role="group" aria-label="章节">' + ch.map(function (c) {
      return '<button type="button" class="video-ch-btn" data-t="' + c[0] + '"><span>' + mmss(c[0]) + '</span>' + c[1] + '</button>'
    }).join('') + '</div>'
  }
  function attachChapters(group) {
    var video = group.querySelector('video')
    /* 倍速按钮也用 video-ch-btn 的样子，只认有秒数的，不然点倍速会跳回开头 */
    var btns = group.querySelectorAll('.video-ch-btn[data-t]')
    if (!video || !btns.length) return
    Array.prototype.forEach.call(btns, function (b) {
      b.addEventListener('click', function () {
        video.currentTime = Number(b.getAttribute('data-t'))
        var p = video.play()
        if (p && p.catch) p.catch(function () {})
      })
    })
    video.addEventListener('timeupdate', function () {
      var on = -1
      Array.prototype.forEach.call(btns, function (b, i) { if (video.currentTime + 0.3 >= Number(b.getAttribute('data-t'))) on = i })
      Array.prototype.forEach.call(btns, function (b, i) { b.classList.toggle('is-on', i === on) })
    })
  }

  /* 倍速（2026-12-04）：Chrome 自带的倍速藏在「⋮」里、Safari 没有，所以在视频下面放一排按钮；选过的记住（按孩子存），换课、刷新还是这个速度 */
  var RATE_KEY = 'sumsum:video:rate:v1'
  var RATES = [0.75, 1, 1.25, 1.5, 2]
  function rateHTML() {
    return '<div class="video-rate" role="group" aria-label="倍速"><span class="video-rate-lbl">倍速</span>' + RATES.map(function (r) {
      return '<button type="button" class="video-ch-btn video-rate-btn" data-rate="' + r + '">' + r + '×</button>'
    }).join('') + '</div>'
  }
  function attachRate(group) {
    var video = group.querySelector('video')
    var btns = group.querySelectorAll('.video-rate-btn')
    if (!video || !btns.length) return
    function apply(r) {
      /* 两个都设：换片源、重新加载时 playbackRate 会被 defaultPlaybackRate 覆盖 */
      video.defaultPlaybackRate = r
      video.playbackRate = r
      Array.prototype.forEach.call(btns, function (b) {
        var on = Number(b.getAttribute('data-rate')) === r
        b.classList.toggle('is-on', on)
        b.setAttribute('aria-pressed', on ? 'true' : 'false')
      })
    }
    var saved = Number(S.store.get(RATE_KEY))
    apply(RATES.indexOf(saved) >= 0 ? saved : 1)
    Array.prototype.forEach.call(btns, function (b) {
      b.addEventListener('click', function () {
        var r = Number(b.getAttribute('data-rate'))
        apply(r)
      })
    })
    /* 点按钮、或者用 Chrome 自带菜单改了倍速：按钮跟着变、记下来 */
    video.addEventListener('ratechange', function () {
      var r = video.playbackRate
      Array.prototype.forEach.call(btns, function (b) {
        var on = Number(b.getAttribute('data-rate')) === r
        b.classList.toggle('is-on', on)
        b.setAttribute('aria-pressed', on ? 'true' : 'false')
      })
      if (RATES.indexOf(r) >= 0 && Number(S.store.get(RATE_KEY)) !== r) S.store.set(RATE_KEY, r)
    })
  }

  /*
   * 空格 = 播放 / 暂停（2026-12-12 站长定）：只在「放大播放」铺满屏幕、或浏览器全屏时生效；
   * 小窗时空格照旧（翻页、打字不受影响）。用捕获阶段抢在按钮前面：不然空格会去「按」刚点过的
   * 「放大播放」、章节、倍速按钮。按钮的空格点击发生在松开键时，所以 keyup 也拦掉。
   */
  var doc = root.document
  function bigVideo() {
    var fs = doc.fullscreenElement || doc.webkitFullscreenElement
    if (fs) return fs.tagName === 'VIDEO' ? fs : fs.querySelector('video')
    if (!doc.body.classList.contains('video-big')) return null
    return doc.querySelector('.video-box.is-big video')
  }
  function isSpace(ev) {
    if (ev.key !== ' ' && ev.code !== 'Space') return false
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return false
    var t = ev.target
    return !(t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)))
  }
  doc.addEventListener('keydown', function (ev) {
    if (!isSpace(ev)) return
    var video = bigVideo()
    if (!video) return
    ev.preventDefault()
    ev.stopPropagation()
    if (ev.repeat) return
    if (video.paused || video.ended) {
      var p = video.play()
      if (p && p.catch) p.catch(function () {})
    } else video.pause()
  }, true)
  doc.addEventListener('keyup', function (ev) {
    if (isSpace(ev) && bigVideo()) { ev.preventDefault(); ev.stopPropagation() }
  }, true)

  S.videoPlayer = { chaptersHTML: chaptersHTML, attachChapters: attachChapters, rateHTML: rateHTML, attachRate: attachRate }
})(window)
