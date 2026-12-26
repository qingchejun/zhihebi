/**
 * 拼音讲解视频登记表（2026-12-25）。和奥数的分开，不然奥数的视频数会算错。
 * 文件和奥数放在一起（/v/aoshu/<file>.mp4，封面同名 .jpg），上线办法、重做换文件名的规矩也一样，见 js/aoshu-videos.js 开头。
 *   ke 第几课（一课一条）；name 这一课的字母；id 是当初 25 课时起的名字（py02b = 第 3 课 d t n l），只当文件名用，别照它猜课号；第 5 课起 id 就是新课号（py05）；
 *   file 文件名（重做就写 py01-2）；free 要和 functions/v 的 FREE_VIDEO_IDS 对上（tools/check-video.js 核对）；
 *   chapters [第几秒, 名字, 哪些知识点]：打分错了，错在哪个知识点就给出对应那一章（知识点 = pinyin-course points() 的 pt；声调题错了是 tone）
 * 没有视频的课，页面上什么都不显示。
 */
;(function (root) {
  'use strict'
  const LIST = [
    { id: 'py01', ke: 1, name: 'a o e i u ü', dur: '4:46', free: true, chapters: [
      [6, 'a', ['a']], [31, 'o', ['o']], [55, 'e', ['e']], [81, 'i', ['i']], [106, 'u', ['u']], [131, 'ü', ['ü']],
      [160, '四个声调', ['tone']], [209, 'u 和 ü', ['u', 'ü']], [228, '考考你', []]] },
    { id: 'py02a', ke: 2, name: 'b p m f', dur: '3:32', free: true, chapters: [
      [6, 'b', ['b']], [30, 'p', ['p']], [54, 'm', ['m']], [79, 'f', ['f']],
      [104, '拼一拼', []], [148, 'b 和 p', ['b', 'p']], [171, '考考你', []]] },
    { id: 'py02b', ke: 3, name: 'd t n l', dur: '3:38', free: true, chapters: [
      [6, 'd', ['d']], [31, 't', ['t']], [55, 'n', ['n']], [79, 'l', ['l']],
      [102, '拼一拼', []], [146, 'b 和 d', ['b', 'd']], [168, '考考你', []]] },
    { id: 'py03a', ke: 4, name: 'g k h', dur: '3:33', chapters: [
      [6, 'g', ['g']], [31, 'k', ['k']], [54, 'h', ['h']], [79, '拼一拼', []],
      [108, '三个音怎么拼', ['3']], [144, '中间的音不能丢', ['3']], [163, '考考你', []]] },
    { id: 'py05', ke: 5, name: 'j q x', dur: '3:40', chapters: [
      [6, 'j', ['j']], [30, 'q', ['q']], [55, 'x', ['x']], [82, '拼一拼', ['3']],
      [103, 'ü 摘两点', ['ü']], [144, '读 u 还是读 ü', ['ü', 'u']], [170, '考考你', []]] },
    { id: 'py06', ke: 6, name: 'z c s', dur: '3:35', chapters: [
      [6, 'z', ['z']], [31, 'c', ['c']], [54, 's', ['s']], [78, 'zi ci si 直接读', ['zi', 'ci', 'si']],
      [117, '拼一拼', ['3']], [148, 'z 和 c', ['z', 'c']], [166, '考考你', []]] },
    { id: 'py07', ke: 7, name: 'zh ch sh r', dur: '4:23', chapters: [
      [6, 'zh', ['zh']], [33, 'ch', ['ch']], [60, 'sh', ['sh']], [88, 'r', ['r']],
      [111, 'zhi chi shi ri 直接读', ['zhi', 'chi', 'shi', 'ri']], [158, '拼一拼', ['3']], [190, 'z 和 zh', ['zh']], [211, '考考你', []]] },
    { id: 'py08', ke: 8, name: 'y w', dur: '3:17', chapters: [
      [6, 'y', ['y']], [30, 'w', ['w']], [54, '拼一拼', []], [74, 'yi wu yu 直接读', ['yi', 'wu', 'yu']],
      [95, 'yu 里藏着 ü', ['yu']], [115, '读 u 还是读 ü', ['yu', 'wu']], [149, '考考你', []]] },
    { id: 'py09', ke: 9, name: 'ai ei ui', dur: '3:58', chapters: [
      [7, 'ai', ['ai']], [36, 'ei', ['ei']], [65, 'ui', ['ui']], [94, '拼一拼', []], [138, '声调标在哪', ['tone']], [172, 'ei 和 ui', ['ei', 'ui']], [195, '考考你', []]] },
    { id: 'py10', ke: 10, name: 'ao ou iu', dur: '3:40', chapters: [
      [7, 'ao', ['ao']], [35, 'ou', ['ou']], [64, 'iu', ['iu']], [94, '拼一拼', []], [133, '声调标在哪', ['tone']], [153, 'iu 和 ui', ['iu']], [178, '考考你', []]] },
    { id: 'py11', ke: 11, name: 'ie üe er', dur: '3:56', chapters: [
      [6, 'ie', ['ie']], [34, 'üe', ['üe']], [63, 'er', ['er']], [92, '拼一拼', []], [115, 'ye yue 直接读', ['ye', 'yue']], [144, '声调标在哪', ['tone']], [170, 'ei 和 ie', ['ie']], [194, '考考你', []]] },
    { id: 'py12', ke: 12, name: 'an en in un ün', dur: '4:52', chapters: [
      [7, 'an', ['an']], [36, 'en', ['en']], [61, 'in', ['in']], [86, 'un', ['un']], [110, 'ün', ['ün']], [137, '拼一拼', []], [156, 'ian 怎么读', ['an']], [205, 'yuan yin yun 直接读', ['yuan', 'yin', 'yun']], [221, 'un 和 ün', ['un', 'ün']], [245, '考考你', []]] },
    { id: 'py13', ke: 13, name: 'ang eng ing ong', dur: '4:06', chapters: [
      [7, 'ang', ['ang']], [38, 'eng', ['eng']], [64, 'ing', ['ing']], [91, 'ong', ['ong']], [117, '拼一拼', []], [145, '三个音怎么拼', ['ong']], [161, 'ying 直接读', ['ying']], [175, 'an 和 ang', ['ang']], [203, '考考你', []]] },
    { id: 'py14', ke: 14, name: '长得像的字母', dur: '2:46', chapters: [
      [6, 'b d p q', ['bdpq']], [54, '考考你', []], [75, 'm 和 n', ['mn']], [101, 'f 和 t', ['ft']], [128, 'u 和 ü', ['uv']]] },
    { id: 'py15', ke: 15, name: 'n 和 l', dur: '2:57', chapters: [
      [6, '听一听', []], [20, 'n 和 l', ['nl']], [72, '考考你', []], [106, 'f 和 h', ['fh']], [138, 'r 和 l', ['rl']]] },
    { id: 'py16', ke: 16, name: '平舌和翘舌', dur: '2:44', chapters: [
      [6, 'z 和 zh', ['zzh']], [61, 'c 和 ch', ['cch']], [98, 's 和 sh', ['ssh']], [136, '考考你', []]] },
    { id: 'py17', ke: 17, name: '前后鼻音', dur: '2:42', chapters: [
      [6, 'an 和 ang', ['anang']], [62, 'en 和 eng', ['eneng']], [97, 'in 和 ing', ['ining']], [136, '考考你', []]] },
    { id: 'py18', ke: 18, name: '韵母双胞胎', dur: '3:17', chapters: [
      [6, 'ai 和 ei', ['aiei']], [68, 'ie 和 ei', ['ieei']], [98, 'iu 和 ui', ['iuui']], [128, 'ao 和 ou', ['aoou']], [157, 'er 和 ei', ['erei']]] },
    { id: 'py19', file: 'py19-2', ke: 19, name: '四个声调', dur: '2:58', chapters: [
      [7, '二声和三声', ['t23']], [62, '四个声调', ['t4']], [113, '两个字连起来', ['two']]] },
    { id: 'py20', ke: 20, name: '两拼三拼直接读', dur: '3:22', chapters: [
      [6, '心里拼', ['quick']], [43, '看一眼就读', ['quick']], [88, '三个音的', []], [109, '中间的音不能丢', ['mid']], [138, '考考你', []]] },
    { id: 'py23', ke: 23, name: '轻声、儿化和变调', dur: '3:12', chapters: [
      [6, '轻声', ['soft']], [43, '儿化', ['erhua']], [80, '两个三声', ['third']], [115, '「一」和「不」', ['yibu']]] },
    { id: 'py26', file: 'py26-2', ke: 26, name: '标调和 ü 的写法', dur: '3:25', chapters: [
      [6, '声调标在哪', ['tmark', 'fix']], [50, 'i 先摘点', ['idot']], [73, 'ü 的两点', ['uzi']], [140, '请 y 和 w 帮忙', ['solo']]] },
    { id: 'py29', file: 'py29-2', ke: 29, name: '隔音符号和大写', dur: '3:28', chapters: [
      [6, '字母顺序', ['abf']], [57, '隔音符号', ['cnt', 'sep']], [127, '开头要大写', ['cap']], [168, '考考你', []]] },
    { id: 'py30', ke: 30, name: '查字典', dur: '3:08', chapters: [
      [7, '查字典四步', ['d3']], [59, '先看第一个字母', ['d1']], [80, '第一个字母一样', ['d2']], [133, '考考你', []]] },
    { id: 'py31', ke: 31, name: '拼音打字', dur: '2:29', chapters: [
      [6, '不打声调', ['k1']], [31, '两点打 v', ['k1']], [74, '挑对字', ['k2']], [115, '考考你', []]] }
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
