/**
 * 拼音讲解视频登记表（2026-12-25）。和奥数的分开，不然奥数的视频数会算错。
 * 文件和奥数放在一起（/v/aoshu/<file>.mp4，封面同名 .jpg），上线办法、重做换文件名的规矩也一样，见 js/aoshu-videos.js 开头。
 *   ke 第几课；page 对着「第一次学」的第几张（第一张是 0；第 2、3 课两条都印在同一张上，都写 0）；name 就是这条视频的叫法：一课有几条时按钮上写字母，不写「上、下」「第几段」；
 *   file 文件名（重做就写 py01-2）；free 要和 functions/v 的 FREE_VIDEO_IDS 对上（tools/check-video.js 核对）；
 *   chapters [第几秒, 名字, 哪些知识点]：打分错了，错在哪个知识点就给出对应那一章（知识点 = pinyin-course points() 的 pt）
 * 没有视频的课，页面上什么都不显示。
 */
;(function (root) {
  'use strict'
  const LIST = [
    { id: 'py01', ke: 1, page: 0, name: 'a o e i u ü', dur: '4:46', free: true, chapters: [
      [6, 'a', ['a']], [31, 'o', ['o']], [55, 'e', ['e']], [81, 'i', ['i']], [106, 'u', ['u']], [131, 'ü', ['ü']],
      [160, '四个声调', []], [209, 'u 和 ü', ['u', 'ü']], [228, '考考你', []]] },
    { id: 'py02a', ke: 2, page: 0, name: 'b p m f', dur: '3:32', free: true, chapters: [
      [6, 'b', ['b']], [30, 'p', ['p']], [54, 'm', ['m']], [79, 'f', ['f']],
      [104, '拼一拼', []], [148, 'b 和 p', ['b', 'p']], [171, '考考你', []]] },
    { id: 'py02b', ke: 2, page: 0, name: 'd t n l', dur: '3:38', free: true, chapters: [
      [6, 'd', ['d']], [31, 't', ['t']], [55, 'n', ['n']], [79, 'l', ['l']],
      [102, '拼一拼', []], [146, 'b 和 d', ['b', 'd']], [168, '考考你', []]] },
    { id: 'py03a', ke: 3, page: 0, name: 'g k h', dur: '3:33', chapters: [
      [6, 'g', ['g']], [31, 'k', ['k']], [54, 'h', ['h']], [79, '拼一拼', []],
      [108, '三个音怎么拼', ['3']], [144, '中间的音不能丢', ['3']], [163, '考考你', []]] }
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
