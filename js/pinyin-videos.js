/**
 * 拼音讲解视频登记表（2026-12-25）。和奥数的分开，不然奥数的视频数会算错。
 * 文件和奥数放在一起（/v/aoshu/<file>.mp4，封面同名 .jpg），上线办法、重做换文件名的规矩也一样，见 js/aoshu-videos.js 开头。
 *   ke 第几课（一课一条）；name 这一课的字母；id 是当初 25 课时起的名字（py02b = 第 3 课 d t n l），只当文件名用，别照它猜课号；第 5 课起 id 就是新课号（py05）；
 *   file 文件名（重做就写 py01-2）；free 要和 functions/v 的 FREE_VIDEO_IDS 对上（tools/check-video.js 核对）；
 *   chapters [第几秒, 名字, 哪些知识点]：打分错了，错在哪个知识点就给出对应那一章（知识点 = pinyin-course points() 的 pt）
 * 没有视频的课，页面上什么都不显示。
 */
;(function (root) {
  'use strict'
  const LIST = [
    { id: 'py01', ke: 1, name: 'a o e i u ü', dur: '4:46', free: true, chapters: [
      [6, 'a', ['a']], [31, 'o', ['o']], [55, 'e', ['e']], [81, 'i', ['i']], [106, 'u', ['u']], [131, 'ü', ['ü']],
      [160, '四个声调', []], [209, 'u 和 ü', ['u', 'ü']], [228, '考考你', []]] },
    { id: 'py02a', ke: 2, name: 'b p m f', dur: '3:32', free: true, chapters: [
      [6, 'b', ['b']], [30, 'p', ['p']], [54, 'm', ['m']], [79, 'f', ['f']],
      [104, '拼一拼', []], [148, 'b 和 p', ['b', 'p']], [171, '考考你', []]] },
    { id: 'py02b', ke: 3, name: 'd t n l', dur: '3:38', free: true, chapters: [
      [6, 'd', ['d']], [31, 't', ['t']], [55, 'n', ['n']], [79, 'l', ['l']],
      [102, '拼一拼', []], [146, 'b 和 d', ['b', 'd']], [168, '考考你', []]] },
    { id: 'py03a', ke: 4, name: 'g k h', dur: '3:33', chapters: [
      [6, 'g', ['g']], [31, 'k', ['k']], [54, 'h', ['h']], [79, '拼一拼', []],
      [108, '三个音怎么拼', ['3']], [144, '中间的音不能丢', ['3']], [163, '考考你', []]] }
  ]
  const all = LIST.map(v => ({ ...v, file: v.file || v.id, src: '/v/aoshu/' + (v.file || v.id) + '.mp4', poster: 'https://video.zhihebi.com/aoshu/' + (v.file || v.id) + '.jpg' }))
  /* 这一课的视频：一课一条 */
  const of = ke => all.find(v => v.ke === ke) || null
  /* 错在这个知识点，看哪一章 */
  function segs(ke, pt) {
    return [of(ke)].filter(Boolean).flatMap(v => v.chapters.filter(c => c[2].includes(pt)).map(c => ({ id: v.id, at: c[0], label: c[1], lesson: ke })))
  }
  root.SumSum = root.SumSum || {}
  root.SumSum.pinyinVideos = { ALL: all, of, segs }
})(typeof window !== 'undefined' ? window : globalThis)
