/**
 * 拼音讲解视频登记表（2026-12-25）。和奥数的分开，不然奥数的视频数会算错。
 * 文件和奥数放在一起（/v/aoshu/<file>.mp4，封面同名 .jpg），上线办法、重做换文件名的规矩也一样，见 js/aoshu-videos.js 开头。
 *   ke 第几课；page 对着「第一次学」的第几张（分段的课一段一条，第一段是 0）；
 *   file 文件名（重做就写 py01-2）；free 要和 functions/v 的 FREE_VIDEO_IDS 对上（tools/check-video.js 核对）；
 *   chapters [第几秒, 名字, 哪些知识点]：打分错了，错在哪个知识点就给出对应那一章（知识点 = pinyin-course points() 的 pt）
 * 没有视频的课，页面上什么都不显示。
 */
;(function (root) {
  'use strict'
  const LIST = [
    { id: 'py01', ke: 1, page: 0, name: 'a o e i u ü', dur: '4:46', free: true, chapters: [
      [6, 'a', ['a']], [31, 'o', ['o']], [55, 'e', ['e']], [81, 'i', ['i']], [106, 'u', ['u']], [131, 'ü', ['ü']],
      [160, '四个声调', []], [209, 'u 和 ü', ['u', 'ü']], [228, '考考你', []]] }
  ]
  const all = LIST.map(v => ({ ...v, file: v.file || v.id, src: '/v/aoshu/' + (v.file || v.id) + '.mp4', poster: 'https://video.zhihebi.com/aoshu/' + (v.file || v.id) + '.jpg' }))
  /* 这一课的视频，按段排好 */
  const of = ke => all.filter(v => v.ke === ke)
  /* 错在这个知识点，看哪一章 */
  function segs(ke, pt) {
    return of(ke).flatMap(v => v.chapters.filter(c => c[2].includes(pt)).map(c => ({ id: v.id, page: v.page, at: c[0], label: c[1], lesson: ke })))
  }
  root.SumSum = root.SumSum || {}
  root.SumSum.pinyinVideos = { ALL: all, of, segs }
})(typeof window !== 'undefined' ? window : globalThis)
