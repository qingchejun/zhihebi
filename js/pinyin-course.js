/**
 * 拼音新课：认拼音 13 课（31 课里的第 1～13 课，一组字母一课，2026-12-25 站长定）的内容、出题和每日练习机制（2026-12-25，细目见「拼音25课细目」，课号对照见 docs/pinyin-25/README.md）。
 *
 * 一课怎么走：
 *   先做 6 题小测，全对就过；没全对接着做这课的题。第二天换一张新题，错 2 题以内算过；错得多，只练错的那一类。
 *   同一课最多连练 3 天，还不过也往前走，错的留在错题里以后再考。
 *   没学过的孩子先做「第一次学」（家长点「没学过」，或小测错 4 题以上自动排），做完再进上面的流程。
 * 每天一张：昨天和前几天错的（最多 4 题，换题考）→ 今天这课 8～10 题 → 以前学过的 3～4 题（隔得越久越先抽到）。
 * 错题：第二天考一次，隔 3 天再考一次，两次都对才算会（和口算一样）。
 *
 * 一题的样子：{ id, t 题型, text 打分卡上的字, lesson, pt 考的是哪个字母, cat 哪一类, … }
 *   text 里用空格隔开的几个音，打分时能单独点；不想拆开的用不换行空格（NB）。
 * 2026-12-26 起默认出综合卷（docs/superpowers/specs/2026-12-26-pinyin-mix-design.md）：学过 3 课以上，每天一张混着考学过的课（mix），
 *   新课家长自己点（want: 'new'）。学过不到 3 课，还是上面的走法。
 * 纯函数、没有 DOM：进度每次从打过分的卷推出来，不另存。纸样在 js/pinyin-paper.js。
 */
;(function (root) {
  'use strict'

  const S = root.SumSum
  const D = S.pinyinData
  const P = S.pinyin
  const SY = S.pinyinSyllables
  const Z = S.pinyinZi
  const NB = '\u00a0'
  const F = S.pinyinFen
  const U = S.pinyinDu
  const LAST = 31

  /* ---------- 31 课目录 ---------- */

  const PARTS = [
    { name: '认拼音', from: 1, to: 13 }, { name: '分清楚', from: 14, to: 19 },
    { name: '读熟练', from: 20, to: 25 }, { name: '写得对、用得上', from: 26, to: 31 }
  ]
  const NAMES = ['a o e i u ü', 'b p m f', 'd t n l', 'g k h', 'j q x', 'z c s', 'zh ch sh r', 'y w', 'ai ei ui', 'ao ou iu', 'ie üe er',
    'an en in un ün', 'ang eng ing ong', '长得像的字母', 'n 和 l', '平舌翘舌', '前后鼻音', '韵母双胞胎', '四个声调',
    '两拼三拼直接读', '整体认读音节', '词语连着读', '轻声、儿化和变调', '读句子', '读短文',
    '标调和 ü 的写法', '听音写拼音', '看词语写拼音', '隔音符号和大写', '查字典', '拼音打字']

  /* ---------- 前 13 课 ----------
   * pages：「第一次学」印几张，每张上有哪几段。段：letters 认和写；demo 示范怎么拼；join 拼一拼（抽几个）；
   *   whole 整个读（只放 16 个整体认读）；extra 单独要记的读法；drop ü 摘两点；mark 标声调；pair 成对读
   * known：「已经学过」小测以外的题（back 前面课学过的音，这课音太少时用它补）；today：每日一张里「今天这课」；start：小测当天接着做的
   * old：对应改版前 14 课里的哪几课（接旧进度）
   */
  const LESSONS = [
    { n: 1, old: [1, 2], free: true,
      pages: [[{ letters: 'a o e', tones: 'a e', tip: '一声平，二声扬，三声拐弯，四声降。边读边用手画' },
        { letters: 'i u ü', tones: 'i ü', tip: 'i 戴上声调，头上的点就摘掉' }]],
      quiz: { letter: 2, syl: 3, dict: 1 },
      known: { row: 1, syl: 8, ear: 4, home: 1, dict: 2 },
      today: { row: 1, syl: 3, ear: 2, home: 1, dict: 1 }, start: { row: 1, syl: 2, ear: 2, home: 1 },
      teach: [['四声用手画', '一声平平走，二声往上扬，三声先下再上，四声往下降。每次读都用手画一遍。']],
      wrong: [['u 和 ü 混', '两个都把嘴撮起来，读 ü 时舌头像在读 i。'], ['二声三声混', '二声一路往上；三声先往下，再上来。用手画着读。'],
        ['o 和 e 混', 'o 的嘴是圆的，e 的嘴是扁的。照着镜子读。']] },
    { n: 2, old: [3], free: true,
      pages: [[{ letters: 'b p m f', demo: 'm ā', join: 5, pool: 'b à|p á|f ú|b ǐ|p í|f ǎ|b ā|p à|f ù|m ǐ|m ù|m á', by: 'b p m f 2' }]],
      quiz: { letter: 2, syl: 3, dict: 1 },
      known: { row: 1, syl: 6, word: 2, pick: 3, ear: 3, dict: 2 },
      today: { row: 1, syl: 3, pick: 2, ear: 2, dict: 1 }, start: { row: 1, syl: 2, pick: 1, ear: 2 },
      teach: [['两个音怎么拼成一个', '前面的音读得又轻又短，后面的音读得响，中间不停。先慢慢说 m、ā，再越说越快，就成了 mā。'],
        ['有气没气', '撕一条薄纸放在嘴前。读 p，纸会飘起来；读 b，纸几乎不动。']],
      wrong: [['b 和 p 混', '半圆在下面是 b，在上面是 p。读的时候用小纸条试：飘起来的是 p。'], ['拼起来不会', '回到「第一次学」的「拼一拼」，两只手碰一下再读。']] },
    { n: 3, old: [4], free: true,
      pages: [[{ letters: 'd t n l', demo: 'd ì', join: 5, pool: 't ǔ|n ǐ|l ù|t ā|n ǚ|l ǐ|t í|n á|l ǜ|d ǎ|d ú', by: 'd t n l 2' }]],
      quiz: { letter: 2, syl: 2, word: 1, dict: 1 },
      known: { row: 1, syl: 6, word: 3, pick: 4, fill: 2, dict: 2 },
      today: { row: 1, syl: 2, word: 2, pick: 1, ear: 2, fill: 1, dict: 1 }, start: { row: 1, word: 1, pick: 2, ear: 2 },
      teach: [['b 和 d 怎么分', '两只手都竖起大拇指，手心对着自己：左手像 b，右手像 d。分不清就伸手比一比。'],
        ['有气没气', '把薄纸放在嘴前。读 t，纸会飘起来；读 d，纸几乎不动。']],
      wrong: [['b 和 d 认反', '看圆肚子在竖线哪一边：b 在右边，d 在左边。'],
        ['n 和 l 混', '捏住鼻子试：n 读不出来，l 照样能读。现在分不清不要紧，第 15 课专门练。']] },
    { n: 4, old: [5],
      pages: [[{ letters: 'g k h', demo: 'g u ā', join: 5, pool: 'h é|k ǔ|g ē|h u à|g u ó|h u ǒ|h ǔ|k ě|d u ō|t u ō|h u ā', by: '2 2 3 3 3', tip: '两个音碰一下；三个音手指点三下，中间的不能丢' }]],
      quiz: { letter: 2, syl: 2, word: 1, dict: 1 },
      known: { row: 1, syl: 6, word: 3, pick: 3, fill: 3, dict: 2 },
      today: { row: 1, syl: 2, word: 2, pick: 1, ear: 2, fill: 1, dict: 1 }, start: { row: 1, word: 1, fill: 1, pick: 1, ear: 2 },
      teach: [['三个音怎么拼', '手指点三下：g、u、ā，越点越快，连成 guā。中间的 u 一丢，就成了 gā。'],
        ['g 和 k', '嘴里一样，差在有没有气。读 k，嘴前的薄纸会飘；读 g，纸几乎不动。']],
      wrong: [['guā 读成 gā', '丢了中间的音。手指点三下，慢慢读，一个也不能少。'], ['h 和 n 认混', 'h 的竖长，伸到最上面；n 的竖短。']] },
    { n: 5, old: [6],
      pages: [[{ letters: 'j q x', join: 5, demo: 'j i ā', pool: 'j ī|q í|x ǐ|x i à|x ī|q ì|j ǐ|x i ā', by: '2 2 2 3 3', drop: 'j q x', tip: 'ia 也是三拼，手指点三下' }]],
      quiz: { letter: 2, syl: 2, word: 1, dict: 1 },
      known: { row: 1, syl: 4, word: 3, pick: 2, uv: 1, fill: 2, dict: 2 },
      today: { row: 1, syl: 2, word: 2, pick: 1, ear: 1, uv: 1, dict: 1 }, start: { row: 1, word: 1, uv: 1, ear: 2 },
      teach: [['两点什么时候摘', 'ü 见 j q x，两点摘下来，样子像个 u，还要读成 ü。'],
        ['jiā 怎么拼', '也是三个音：j、i、ā，手指点三下，中间的 i 不能丢。']],
      wrong: [['ju 读成「猪」', '心里先读 ü，再接 j。看到 j q x 后面的 u，都读 ü。'],
        ['q 和 p、g 认混', 'q 的半圆在左边，竖直直的；g 的竖有弯钩；p 的半圆在右边。']] },
    { n: 6, old: [7],
      pages: [[{ letters: 'z c s', demo: 'z ú', join: 5, pool: 'c ā|s ù|z u ò|z ǔ|c u ò|s è|c ū|c ù|z á|s ǎ', by: '2 2 2 2 3', whole: 'zǐ cì sì zì cí sī', wn: 3 }]],
      quiz: { letter: 2, syl: 2, word: 1, dict: 1 },
      known: { row: 1, whole: 2, word: 4, back: 6, pick: 2, ear: 1 },
      today: { row: 1, whole: 1, syl: 1, word: 2, pick: 1, ear: 2, dict: 1 }, start: { row: 1, whole: 1, word: 1, pick: 1, ear: 2 },
      teach: [['舌头放哪', 'z c s 舌尖放平，顶在牙齿背后。c 有气，z 没有气，用薄纸试一试。'],
        ['整个读，不拼', 'zi ci si 看到就直接读，不拆开。']],
      wrong: [['把 zi 拿去拼', '告诉孩子这是一家人，不分开。指着整个 zi，一口读出来。'], ['z 和 c 混', '嘴前放薄纸：飘起来的是 c。']] },
    { n: 7, old: [8],
      pages: [[{ letters: 'zh ch sh r', demo: 'zh ú', join: 5, pool: 'ch ē|sh ū|r è|zh ù|ch á|sh ù|zh u ō|sh u ō|ch ū|sh ā|r ù', by: '2 2 2 2 3', whole: 'zhǐ chī shí rì zhī chǐ shì', wn: 4 }]],
      quiz: { letter: 2, syl: 2, word: 1, dict: 1 },
      known: { row: 1, whole: 4, syl: 3, word: 3, pick: 4, dict: 2 },
      today: { row: 1, whole: 2, syl: 1, word: 2, pick: 1, ear: 2, dict: 1 }, start: { row: 1, whole: 2, word: 1, pick: 1, ear: 1 },
      teach: [['舌头放哪', 'zh ch sh r 舌尖往上翘，z c s 舌尖放平。现在知道不一样就行，第 16 课专门练。'],
        ['整个读，不拼', 'zhi chi shi ri 看到就直接读，不拆开。']],
      wrong: [['把 zhi 拿去拼', '指着整个 zhi，家长读一遍，孩子跟一遍，不拆开。'], ['平舌翘舌分不清', '先不纠正，以后做第 16 课。']] },
    { n: 8, old: [9],
      pages: [[{ letters: 'y w', demo: 'y á', join: 5, pool: 'w ǒ|y ā|w á|w à|y ǎ|w ā', by: '2 2 2 2 2', whole: 'yī wǔ yú yǐ wū yǔ', wn: 6 }]],
      quiz: { letter: 2, whole: 2, word: 1, dict: 1 },
      known: { row: 1, whole: 4, syl: 1, word: 5, back: 5, pick: 2, dict: 2 },
      today: { row: 1, whole: 2, syl: 1, word: 3, pick: 1, ear: 1, dict: 1 }, start: { row: 1, whole: 2, word: 2, pick: 1 },
      teach: [['y 和 w', 'y 读得和 i 差不多，w 读得和 u 差不多，都要轻短。'],
        ['整个读，不拼', 'yi wu yu 看到就直接读，不拆开。yu 里的 u 读 ü。']],
      wrong: [['yu 读成「衣乌」', 'yu 就是 ü 穿了件 y 的外衣，还读 ü。'], ['yi 拿去拼', '指着整个 yi，一口读出来，就是「衣」。']] },
    { n: 9, old: [10],
      pages: [[{ letters: 'ai ei ui', demo: 'b ái', join: 5, pool: 'm èi|h ēi|sh uǐ|k āi|d uì|f ēi|l ái|z uì|h ǎi', by: 'ai ei ui ai ei', mark: 'ai ei ui' }]],
      quiz: { letter: 2, syl: 2, word: 1, dict: 1 },
      known: { row: 1, syl: 6, word: 3, mark: 3, pick: 4, dict: 2 },
      today: { row: 1, syl: 2, word: 2, mark: 2, pick: 1, ear: 1, dict: 1 }, start: { row: 1, word: 1, mark: 2, pick: 1, ear: 1 },
      teach: [['两个音滑过去', '从前一个音滑到后一个音，中间不断。a 到 i，嘴慢慢合上，就是 ai。'],
        ['声调标在哪', '先找 a；没有 a，找 o 和 e；ui 标在后面的 i 上。所以是 bái、fēi、shuǐ。']],
      wrong: [['ui 标错', '标在后面那个字母上：shuǐ 标 i。'], ['ai 和 ei 混', 'ai 从 a 开始，嘴先张大；ei 从 e 开始，嘴只张一半。']] },
    { n: 10, old: [11],
      pages: [[{ letters: 'ao ou iu', demo: 'm āo', join: 5, pool: 'g ǒu|l iù|h ǎo|sh ǒu|n iú|x i ǎo|t óu|q iú|n i ǎo|d āo|t i ào', by: 'ao ou iu ou iao', mark: 'ao ou iu' }]],
      quiz: { letter: 2, syl: 2, word: 1, dict: 1 },
      known: { row: 1, syl: 6, word: 3, mark: 3, pick: 4, dict: 2 },
      today: { row: 1, syl: 2, word: 2, mark: 2, pick: 1, ear: 1, dict: 1 }, start: { row: 1, word: 1, mark: 2, pick: 1, ear: 1 },
      teach: [['两个音滑过去', '从前一个音滑到后一个音，中间不断。a 到 o，嘴从大慢慢拢圆，就是 ao。'],
        ['iu 和 ui 标在哪', '都标在后面那个字母上：liù 标 u，shuǐ 标 i。']],
      wrong: [['iu 和 ui 标错', '都标在后面那个字母上：iu 标 u，ui 标 i。'], ['ao 和 ou 混', 'ao 开头嘴张大，ou 开头嘴是圆的。']] },
    { n: 11, old: [12],
      pages: [[{ letters: 'ie üe er', demo: 'x ié', join: 5, pool: 'j iě|x ué|q iè|j ié|t iě|x uě|x iě|q uè', by: 'ie üe ie üe ie', whole: 'yè yuè yé yě', wn: 3, extra: ['er 自己读', '前面不加别的字母，舌尖卷起来', 'èr ěr ér', 2], mark: 'ie üe' }]],
      quiz: { letter: 2, syl: 2, word: 1, dict: 1 },
      known: { row: 1, syl: 4, word: 3, back: 4, mark: 3, pick: 2, dict: 2 },
      today: { row: 1, syl: 2, word: 2, mark: 2, pick: 1, ear: 1, dict: 1 }, start: { row: 1, word: 1, mark: 2, pick: 1, ear: 1 },
      teach: [['谁在前面，嘴从谁开始', 'ie 从 i 滑到 e，üe 从 ü 滑到 e，中间不断。'],
        ['ye 和 yue', '看到就直接读，不拆开。yue 里的 u 读 ü。']],
      wrong: [['ei 和 ie 认反', '谁在前面，嘴就从谁开始。ei 从 e 开始，ie 从 i 开始。'],
        ['er 读成 ei', 'er 读的时候舌尖要卷起来，ei 不卷。']] },
    { n: 12, old: [13],
      pages: [[{ letters: 'an en in un ün', demo: 'sh ān', join: 5, pool: 'm én|l ín|ch ūn|q ún|k àn|x īn|b ěn|l ún|t i ān|q ín|s ǎn|j ūn|g u ān|n i án', by: 'en in un ün 3', whole: 'yuán yīn yún yǐn yuǎn yùn', wn: 3, extra: ['yan 要记住', '写的是 a，读起来像「烟」，别拆开拼', 'yān yǎn yàn', 2] }]],
      quiz: { letter: 2, syl: 2, word: 1, dict: 1 },
      known: { row: 1, syl: 6, word: 3, fill: 4, ear: 2, dict: 2 },
      today: { row: 1, syl: 2, word: 2, pick: 1, fill: 1, ear: 2, dict: 1 }, start: { row: 1, word: 1, pick: 2, ear: 2 },
      teach: [['最后舌尖顶住', '先读前面的音，舌尖马上顶住上牙后面，声音从鼻子出来。'],
        ['yan 怎么读', 'yan 和 ian 写的是 a，读起来嘴没有张那么大，像「烟」。直接记住「烟」这个音。'],
        ['un 有时是 ün', 'un 跟在 j q x y 后面，其实是 ün：jun、qun、xun、yun。']],
      wrong: [['yan 读成「衣安」', '别拆开拼。读「烟、眼、燕」，都是它。'], ['jun 读成 zhun', '心里先读 ün，再接 j。'],
        ['un 和 ün 混', '看前面是谁：j q x y 后面的都读 ün，别的读 un。']] },
    { n: 13, old: [14],
      pages: [[{ letters: 'ang eng ing ong', demo: 'f ēng', join: 5, pool: 'b āng|d ēng|x īng|h óng|l óng|t áng|q īng|j i āng|h u áng|x i óng|m íng|l ěng|ch u áng|x i ǎng', by: 'ang ing ong 3 3', whole: 'yīng yǐng yíng', wn: 2, pair: 'lán láng|shān shāng|fàn fàng|tán táng' }]],
      quiz: { letter: 2, syl: 2, word: 1, dict: 1 },
      known: { row: 1, syl: 6, word: 3, mix: 1, fill: 4, dict: 2 },
      today: { row: 1, syl: 1, word: 2, mix: 1, pick: 1, fill: 1, ear: 2, dict: 1 }, start: { row: 1, word: 1, pick: 2, ear: 2 },
      teach: [['最后舌根往后抬', '先读前面的音，舌根往后抬，嘴不闭，声音从鼻子出来。'],
        ['an 和 ang', '读完 an，舌尖顶在前面；读完 ang，舌头在后面，嘴还张着。现在只比这一组，第 17 课再细练。']],
      wrong: [['ing 读成 in', '最后别把舌尖顶上去，嘴张着，舌根往后抬。'], ['ong 写成 eng', '嘴是圆的写 ong，嘴是扁的写 eng。'],
        ['黄 huáng 读成 háng', '丢了中间的音。手指点三下：h、u、áng。']] }
  ]
  LESSONS.forEach(l => {
    l.dir = 'py-' + l.n; l.letters = NAMES[l.n - 1].split(' '); l.label = NAMES[l.n - 1]
    /* 标题里一段一段隔开：b p m f　d t n l */
    l.title = '第 ' + l.n + ' 课　' + l.pages.flat().map(p => p.letters).join('　')
  })
  const FEN = 14 /* 从第 14 课起是「分清楚」：先测，混哪组练哪组 */
  F.LESSONS.forEach(l => LESSONS.push({ ...l, fen: true, dir: 'py-' + l.n, label: l.name, letters: [], title: '第 ' + l.n + ' 课　' + l.name }))
  const DU = 20 /* 第 20 课起是读熟练、写得对：一课一张练习纸，错 2 题以内就过（js/pinyin-du.js） */
  U.LESSONS.forEach(l => LESSONS.push({ ...l, du: true, dir: 'py-' + l.n, label: l.name, letters: [], title: '第 ' + l.n + ' 课　' + l.name }))
  const groupOf = (k, key) => LESSONS[k - 1].groups.find(g => g.key === key)


  const CATS = { zi: '认字母', pin: '拼读', diao: '声调', ting: '听', xie: '写', dong: '读懂', yong: '用拼音' }
  const CAT = { circle: 'zi', frow: 'zi', dletter: 'xie', srow: 'pin', sort: 'pin', link: 'pin', twist: 'pin', mean: 'diao', hmark: 'diao', letter: 'zi', row: 'zi', trace: 'zi', syl: 'pin', word: 'pin', join: 'pin', whole: 'pin', mix: 'pin', pair: 'pin', pick: 'pin', uv: 'pin', uvp: 'pin',
    tone4: 'diao', home: 'diao', mark: 'diao', ear: 'ting', dict: 'xie', fill: 'xie', drop: 'xie' }

  /* ---------- 音节：拆、拼、算第几课 ---------- */

  Object.assign(CAT, U.CATS)
  const LEVEL = Object.create(null)
  LESSONS.forEach(l => l.letters.forEach(x => { LEVEL[x] = l.n }))
  const MARKS = { a: 'āáǎà', o: 'ōóǒò', e: 'ēéěè', i: 'īíǐì', u: 'ūúǔù', 'ü': 'ǖǘǚǜ' }
  const PLAIN = Object.create(null)
  Object.keys(MARKS).forEach(v => Array.from(MARKS[v]).forEach((c, i) => { PLAIN[c] = [v, i + 1] }))
  const WHOLE = new Set(S.pinyinLetters.WHOLE.map(w => w.id))

  function bare(s) { return Array.from(s).map(c => PLAIN[c] ? PLAIN[c][0] : c).join('') }
  function toneOf(s) { const c = Array.from(s).find(x => PLAIN[x]); return c ? PLAIN[c][1] : 0 }
  function withTone(b, n) {
    if (!n) return b
    const list = Array.from(b)
    let i = ['a', 'o', 'e'].map(v => list.indexOf(v)).find(x => x >= 0)
    if (i === undefined) i = list.reduce((at, c, k) => 'iuü'.includes(c) ? k : at, -1)
    list[i] = MARKS[list[i]][n - 1]
    return list.join('')
  }
  const cache = Object.create(null)
  /* bà → { ini:'b', med:'', fin:'a', tone:4, lesson:2, pt:'b' }；pt 是这个音节里这一课新学的那个字母（三拼是 3） */
  function parse(s) {
    if (s in cache) return cache[s]
    const b = bare(s)
    const tone = toneOf(s)
    let out = null
    if (LEVEL[b] === 1) out = { ini: '', med: '', fin: b, tone, lesson: 1, pt: b }
    else {
      const x = SY.split(b)
      if (x) {
        const ini = x.initial
        let fin = x.final
        if (['j', 'q', 'x', 'y'].includes(ini) && fin[0] === 'u') fin = 'ü' + fin.slice(1)
        let med = ''
        if (!LEVEL[fin] && LEVEL[fin.slice(1)] && 'iuü'.includes(fin[0])) { med = fin[0]; fin = fin.slice(1) }
        if (LEVEL[fin]) {
          const levels = [ini ? LEVEL[ini] : 0, LEVEL[fin], med ? 4 : 0]
          let lesson = Math.max(...levels)
          if (b === 'ye') lesson = 11 /* ye 和 ie 一起学 */
          const pt = WHOLE.has(b) ? b : LEVEL[fin] === lesson ? fin : ini && LEVEL[ini] === lesson ? ini : '3'
          out = { ini, med, fin, tone, lesson, pt }
        }
      }
    }
    return (cache[s] = out)
  }
  function lessonOf(text) {
    const all = text.split(' ').map(s => parse(s))
    return all.includes(null) ? null : Math.max(...all.map(x => x.lesson))
  }
  function real(b, tone) { return Boolean(SY.split(b)) && (Z.real[b] || '').includes(String(tone)) }
  /* 不当错的选项用：念出来不好听 */
  const RUDE = new Set(['cào', 'pì', 'bī', 'diǎo', 'niào', 'sǐ', 'shǐ'])
  function build(ini, med, fin, tone) {
    let f = med + fin
    if (['j', 'q', 'x', 'y'].includes(ini) && f[0] === 'ü') f = 'u' + f.slice(1)
    const b = ini + f
    return real(b, tone) && !RUDE.has(withTone(b, tone)) ? withTone(b, tone) : null
  }

  /* ---------- 抽题用的随机：同一个种子永远抽出同一张 ---------- */

  function hash(text) {
    let h = 2166136261
    for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619) >>> 0
    h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0
    return (h ^ (h >>> 13)) >>> 0
  }
  function shuffle(list, seed) {
    return list.map((x, i) => [hash(seed + '|' + i + '|' + (typeof x === 'string' ? x : x.text)), x]).sort((a, b) => a[0] - b[0]).map(x => x[1])
  }

  /* ---------- 题库 ---------- */

  const WORDS = D.vocabulary.map(w => ({ py: w.pinyin, han: w.hanzi, lesson: lessonOf(w.pinyin) })).filter(w => w.lesson)
  const PRINT = new Set(Z.list.flatMap(e => e.zi.filter(z => z.print).map(z => z.z)))
  const SYL = Z.list.map(e => ({ s: e.s, zi: e.zi, hard: e.hard ? 3 : 0, ...parse(e.s) })).filter(e => e.lesson > 1)

  /* 容易听错、看错的：只放这一课已经学过的，平翘舌、n l、前后鼻音留给第 15～17 课 */
  const MIX_INI = { b: 'p d', p: 'b', m: 'n b', d: 't b', t: 'd', n: 'm', l: 'd t', f: 'p b', g: 'k', k: 'g', h: 'k g', j: 'q x', q: 'j x', x: 'q j',
    z: 'c', c: 'z', s: 'c z', zh: 'ch', ch: 'zh sh', sh: 'ch', r: 'sh', y: 'w', w: 'y' }
  const MIX_FIN = { ai: 'ei ao', ei: 'ai', ui: 'iu', ao: 'ou ai', ou: 'ao', iu: 'ui ie', ie: 'üe iu', 'üe': 'ie', an: 'en', en: 'an', in: 'an en', un: 'en an', 'ün': 'in',
    ang: 'eng ong', eng: 'ong ang', ing: 'eng ang', ong: 'eng ang', u: 'ü i', 'ü': 'u i', i: 'ü', o: 'a', a: 'o u', e: 'a u' }

  function confuse(s, k) {
    const x = parse(s)
    const out = []
    const add = v => { if (v && v !== s && !out.includes(v) && parse(v).lesson <= k && !(x.fin === 'ü' && 'jqxy'.includes(x.ini) && bare(v) === bare(s))) out.push(v) }
    const ini = () => (MIX_INI[x.ini] || '').split(' ').filter(Boolean).forEach(i => add(build(i, x.med, x.fin, x.tone)))
    const fin = () => (MIX_FIN[x.fin] || '').split(' ').filter(Boolean).forEach(f => add(build(x.ini, x.med, f, x.tone)))
    if (x.med) add(build(x.ini, '', x.fin, x.tone)) /* guā → gā */
    if (x.pt === x.ini) { ini(); fin() } else { fin(); ini() }
    return out
  }

  function sayOf(e) {
    const z = e.zi.find(y => y.word.length > 1) || e.zi[0]
    return e.s + '（' + (z.word.length > 1 ? z.word + '的' + z.z : z.z) + '）'
  }
  const VOWELS = []
  ;['a', 'o', 'e', 'i', 'u', 'ü'].forEach(v => [1, 2, 3, 4].forEach(n => VOWELS.push(withTone(v, n))))

  const banks = Object.create(null)
  const duBank = U.make({ parse, bare, toneOf, withTone, shuffle, hash, SYL, WORDS, real, sayOf, WHOLE, Z })
  /* 一课一种题的全部候选，每条已经是一道题（还没有题号） */
  function bank(t, k) {
    if (k >= DU) return duBank(t, k)
    const key = t + k
    if (banks[key]) return banks[key]
    const l = LESSONS[k - 1]
    let out = []
    const mk = (text, pt, more) => ({ t, text, lesson: k, pt, cat: k === 1 && t === 'syl' ? 'diao' : CAT[t], ...more })
    const list = SYL.filter(e => e.lesson === k)
    if (t === 'letter' || t === 'trace') out = l.letters.map(x => mk(x, x))
    else if (t === 'syl') out = k === 1 ? VOWELS.map(v => mk(v, bare(v))) : list.filter(e => !l.pages.flat().some(p => p.whole) || k > 8 || !WHOLE.has(bare(e.s))).map(e => mk(e.s, e.pt, { far: e.hard }))
    else if (t === 'whole') out = list.filter(e => WHOLE.has(bare(e.s))).map(e => mk(e.s, e.pt, { far: e.hard }))
    else if (t === 'word') {
      const mine = WORDS.filter(w => w.lesson === k)
      const long = mine.filter(w => w.han.length > 1)
      out = long.map(w => mk(w.py, w.py.split(' ').map(parse).find(x => x.lesson === k).pt, { han: w.han }))
    } else if (t === 'pick') {
      list.forEach(e => e.zi.filter(z => z.print).forEach(z => confuse(e.s, k).forEach((o, i) => {
        if (z.alt.includes(bare(o))) return
        out.push(mk(z.z + NB + e.s, e.pt, { han: z.z, ans: e.s, opts: [e.s, o], far: i + e.hard }))
      })))
    } else if (t === 'ear') {
      if (k === 1) {
        ;['o e', 'u ü', 'i ü', 'a e', 'o u'].forEach(p => { const [a, b] = p.split(' '); out.push(mk('听' + NB + a, a, { ans: a, say: a, opts: [a, b] }), mk('听' + NB + b, b, { ans: b, say: b, opts: [b, a] })) })
        VOWELS.forEach(v => { const n = toneOf(v); const o = withTone(bare(v), [4, 3, 2, 1][n - 1]); out.push(mk('听' + NB + v, bare(v), { ans: v, say: v, opts: [v, o] })) })
      } else list.forEach(e => {
        const o = confuse(e.s, k).slice(0, 2)
        if (e.tone === 2 || e.tone === 3) { const v = build(e.ini, e.med, e.fin, 5 - e.tone); if (v) o.push(v) }
        o.forEach((v, i) => out.push(mk('听' + NB + e.s, e.pt, { ans: e.s, say: sayOf(e), opts: [e.s, v], far: i + e.hard })))
      })
    } else if (t === 'dict') {
      out = k === 1 ? VOWELS.map(v => mk('写' + NB + v, bare(v), { ans: v, say: v })) : list.map(e => mk('写' + NB + e.s, e.pt, { ans: e.s, say: sayOf(e), far: e.hard }))
    } else if (t === 'mark') {
      out = list.filter(e => Array.from(bare(e.s)).filter(c => MARKS[c]).length > 1).map(e => mk(e.s, e.pt, { show: bare(e.s), tone: e.tone, ans: e.s, far: e.hard }))
    } else if (t === 'uvp') {
      out = list.concat(SYL.filter(e => e.lesson > 1 && e.lesson < 5)).filter(e => !e.med && (e.fin === 'u' || (e.fin === 'ü' && 'jqx'.includes(e.ini)))).map(e => mk(e.s, e.fin, { ans: e.fin }))
    } else if (t === 'fill') {
      WORDS.filter(w => w.lesson === k && w.han.length < 3 && Array.from(w.han).every(c => PRINT.has(c))).forEach(w => {
        const syl = w.py.split(' ')
        syl.forEach((s, i) => {
          const x = parse(s)
          if (x.lesson !== k || !x.tone || WHOLE.has(bare(s))) return
          let a, z, ans
          if (k === 4) { if (!x.med) return; a = x.ini; ans = x.med; z = s.slice(x.ini.length + 1) } /* 补中间的音 */
          else if (k < 9) { if (!x.ini) return; a = ''; ans = x.ini; z = s.slice(x.ini.length) } /* 补声母 */
          else { if (!x.ini) return; a = s.slice(0, x.ini.length + x.med.length); ans = s.slice(a.length); z = '' } /* 补韵母，声调一起写 */
          out.push(mk(w.han + NB + ans, x.pt, { han: w.han, ans, syl: syl.map((y, j) => j === i ? [a, z] : y) }))
        })
      })
    }
    return (banks[key] = out)
  }

  /* ---------- 第 14～19 课的题库：一组一组出 ---------- */

  const SHAPE_ASK = { b: '右下', d: '左下', p: '右上', q: '左上' }
  /* 一个音换到对面去：nà → là。对面没有这个音就不要 */
  function flip(g, s) {
    const x = parse(s)
    if (!x) return []
    if (g.side === 'er') return []
    if (g.side === 'ini') return g.a.includes(x.ini) ? [build(g.b[0], x.med, x.fin, x.tone)] : g.b.includes(x.ini) ? [build(g.a[0], x.med, x.fin, x.tone)] : []
    if (g.side === 'fin') return g.a.includes(x.fin) ? [build(x.ini, x.med, g.b[0], x.tone)] : g.b.includes(x.fin) ? [build(x.ini, x.med, g.a[0], x.tone)] : []
    if (g.key === 'uv') return x.fin === 'u' && 'nl'.includes(x.ini) && x.ini ? [build(x.ini, '', 'ü', x.tone)] : x.fin === 'ü' && 'nl'.includes(x.ini) && x.ini ? [build(x.ini, '', 'u', x.tone)] : []
    if (g.side === 'shape') return g.a.includes(x.ini) ? g.a.filter(i => i !== x.ini).map(i => build(i, x.med, x.fin, x.tone)) : []
    if (g.key === 't23') return x.tone === 2 || x.tone === 3 ? [build(x.ini, x.med, x.fin, 5 - x.tone)] : []
    return []
  }
  /* 这个音属于哪一边；两边都不是就是 null */
  function sideOf(g, s) {
    const x = parse(s)
    if (!x) return null
    if (g.key === 'uv') return 'nl'.includes(x.ini) && x.ini && ['u', 'ü'].includes(x.fin) ? x.fin : null
    if (g.side === 'er') return x.fin === 'er' || x.fin === 'ei' ? x.fin : null
    if (g.side === 'tone') return x.tone || null
    const v = g.side === 'fin' ? x.fin : x.ini
    return g.a.concat(g.b || []).includes(v) ? v : null
  }
  const EASY = SYL.filter(e => !e.hard)
  /* 这组能用的音：对面也真有这个音 */
  function groupSyl(g) {
    return cache2(g, 'syl', () => SYL.filter(e => sideOf(g, e.s) && (g.side === 'er' || flip(g, e.s).some(Boolean))))
  }
  const store2 = Object.create(null)
  function cache2(g, t, fn) { const key = g.key + '|' + t; return store2[key] || (store2[key] = fn()) }

  /* er 没有声母，拿声调一样的 ei 来比：ér wéi */
  function erPairs(g) { return SYL.filter(r => sideOf(g, r.s) === 'er').flatMap(r => SYL.filter(e => sideOf(g, e.s) === 'ei' && e.tone === r.tone).map(e => [r, e])) }
  function fenBank(t, g) {
    return cache2(g, t, () => {
      const k = g.lesson
      const mk = (text, more) => ({ t, text, lesson: k, pt: g.key, cat: CAT[t], ...more })
      const list = groupSyl(g)
      if (t === 'syl') return list.map(e => mk(e.s, { sub: sideOf(g, e.s), far: e.hard }))
      if (t === 'pair') {
        if (g.key === 't4') return []
        if (g.side === 'er') return erPairs(g).map(([r, e]) => mk(r.s + ' ' + e.s, { sub: r.s, far: 0 }))
        if (g.key === 'iuui') return [1, 2, 3, 4].map(n => mk(withTone('iu', n) + ' ' + withTone('ui', n), { sub: n }))
        const first = g.side === 'tone' ? 2 : g.a[0]
        const seen = new Set()
        return list.flatMap(e => flip(g, e.s).filter(Boolean).map(o => {
          const two = g.side === 'shape' ? [e.s, o] : sideOf(g, e.s) === first ? [e.s, o] : [o, e.s]
          const key = two.slice().sort().join()
          return seen.has(key) ? null : (seen.add(key), mk(two.join(' '), { sub: parse(e.s).fin, far: e.hard }))
        }).filter(Boolean))
      }
      if (t === 'ear') {
        if (g.side === 'er') return erPairs(g).flatMap(x => [x, [x[1], x[0]]]).map(([e, o]) => mk('听' + NB + e.s, { ans: e.s, say: sayOf(e), opts: [e.s, o.s], sub: sideOf(g, e.s), far: 0 }))
        /* iu 和 ui 没有几个声母一样的音，直接听后半边 */
        if (g.key === 'iuui') return [['iu', 'ui'], ['ui', 'iu']].flatMap(([v, o]) => [1, 2, 3, 4].filter(n => v === 'ui' || n > 1).map(n => {
          const word = v === 'iu' ? ['', '', '牛', '酒', '六'][n] : ['', '推', '回', '水', '对'][n]
          return mk('听' + NB + withTone(v, n), { ans: withTone(v, n), say: withTone(v, n) + '（「' + word + '」的后半边）', opts: [withTone(v, n), withTone(o, n)], sub: v })
        }))
        return list.flatMap(e => flip(g, e.s).filter(Boolean).map(o => mk('听' + NB + e.s, { ans: e.s, say: sayOf(e), opts: [e.s, o], sub: sideOf(g, e.s), far: e.hard })))
      }
      if (t === 'pick') return list.flatMap(e => e.zi.filter(z => z.print).flatMap(z => flip(g, e.s).filter(o => o && !z.alt.includes(bare(o))).map(o => mk(z.z + NB + e.s, { han: z.z, ans: e.s, opts: [e.s, o], sub: sideOf(g, e.s), far: e.hard }))))
      if (t === 'dict') return list.map(e => mk('写' + NB + e.s, { ans: e.s, say: sayOf(e), sub: sideOf(g, e.s), far: e.hard }))
      if (t === 'dletter') return g.a.map(x => mk('写' + NB + x, { ans: x, say: x + '（' + L_ASK(g, x) + '）', sub: x }))
      const sides = w => { const out = new Set(); w.py.split(' ').forEach(s => { const v = sideOf(g, s); if (v) out.add(v) }); return out }
      if (t === 'word') {
        if (g.key === 't4') return WORDS.filter(w => w.han.length === 2 && w.py.split(' ').every(toneOf)).map(w => mk(w.py, { han: w.han, sub: toneOf(w.py.split(' ')[0]) }))
        if (g.key === 'two') return F.TWO.map(w => mk(w.py, { han: w.han, sub: w.py.split(' ').map(toneOf).join('') }))
        return WORDS.filter(w => w.han.length === 2 && sides(w).size === 1 && (g.side !== 'tone' || !w.py.split(' ').every(s => toneOf(s) === 3)))
          .map(w => mk(w.py, { han: w.han, sub: Array.from(sides(w))[0] })).filter(x => g.key !== 't23' || [2, 3].includes(x.sub))
      }
      if (t === 'mixed') {
        if (g.key === 't23') return WORDS.filter(w => ['23', '32'].includes(w.py.split(' ').map(toneOf).join(''))).map(w => mk(w.py, { t: 'word', cat: CAT.word, han: w.han, sub: w.py.split(' ').map(toneOf).join('') }))
        return g.mixed.map(w => mk(w.py, { t: 'word', cat: CAT.word, han: w.han, sub: w.py }))
      }
      if (t === 'fill') {
        const src = WORDS.concat(g.mixed.map(w => ({ han: w.han, py: w.py })))
        return src.filter((w, i) => w.han.length < 3 && Array.from(w.han).every(c => PRINT.has(c)) && src.findIndex(x => x.han === w.han) === i).flatMap(w => {
          const syl = w.py.split(' ')
          return syl.map((s, i) => {
            const x = parse(s)
            const v = sideOf(g, s)
            if (!x || !v || !x.tone) return null
            let a, z, ans
            if (g.lesson === 17) { ans = v.endsWith('ng') ? 'ng' : 'n'; a = s.slice(0, -ans.length); z = '' }
            else if (g.side === 'fin') { if (!x.ini) return null; a = s.slice(0, x.ini.length + x.med.length); ans = s.slice(a.length); z = '' }
            else { ans = x.ini; a = ''; z = s.slice(ans.length) }
            return mk(w.han + NB + ans, { han: w.han, ans, syl: syl.map((y, j) => j === i ? [a, z] : y), sub: v })
          }).filter(Boolean)
        })
      }
      if (t === 'hmark') {
        if (g.key === 'two') return F.TWO.map(w => mk('标' + NB + w.py.replace(' ', NB), { ans: w.py, show: w.py.split(' ').map(bare).join(' '), say: w.py + '（' + w.han + '）', han: w.han, sub: w.py.split(' ').map(toneOf).join('') }))
        return SYL.filter(e => !e.hard && (g.key === 't4' || (e.tone === 2 || e.tone === 3))).map(e => mk('标' + NB + e.s, { ans: e.s, show: bare(e.s), say: sayOf(e), sub: e.tone }))
      }
      if (t === 'mean') {
        const src = (g.key === 'two' ? F.MEAN2 : F.MEAN).map(x => x.filter(w => Array.from(w.han).every(c => PRINT.has(c)))).filter(x => x.length > 1)
        return src.flatMap((x, i) => x.flatMap(w => x.filter(o => o !== w).map(o => mk(w.py.replace(' ', NB), { ans: w.han, hans: [w.han, o.han], sub: 'm' + i }))))
      }
      if (t === 'twist') return (g.twist || []).map((w, i) => mk(w.py, { han: w.han, sub: i }))
      return []
    })
  }
  function L_ASK(g, x) { return g.key === 'bdpq' ? '圆肚子在' + SHAPE_ASK[x] : { m: '两座桥', n: '一座桥', f: '弯头路灯', t: '十字带钩', u: '没有点', 'ü': '头上两点' }[x] }

  /* 每次现拼的几种：圈字母、打乱读、分两栏、连一连 */
  function fenMake(t, g, n, seed) {
    const mk = (text, more) => ({ t, text, lesson: g.lesson, pt: g.key, cat: CAT[t], ...more })
    const some = (list, m, tag) => shuffle(list, seed + tag).slice(0, m)
    if (t === 'circle') {
      const all = g.a.length > 2 ? shuffle(g.a, seed + 'c') : g.a.concat(g.a)
      return all.slice(0, n).map((x, i) => {
        const others = g.a.filter(y => y !== x)
        const out = [x, x, x].concat(Array.from({ length: 5 }, (_, j) => others[j % others.length]))
        return mk(shuffle(out, seed + 'c' + i).join(' '), { target: x })
      })
    }
    if (t === 'frow') return [mk(shuffle(Array.from({ length: 8 }, (_, i) => g.a[i % g.a.length]), seed + 'f').join(' '))]
    if (t === 'srow') {
      if (g.key === 't4') return some(['ma', 'ba', 'yi', 'wu', 'yu', 'da', 'tu', 'hu', 'shi', 'fei', 'hao', 'qi', 'ji'].filter(b => [1, 2, 3, 4].every(x => real(b, x))), n, 's').map(b => mk(shuffle([1, 2, 3, 4], seed + b).map(x => withTone(b, x)).join(' ')))
      const by = g.side === 'tone' ? [2, 3] : g.a.concat(g.b || [])
      return by.slice(0, n).map(v => mk(rows(g, v, seed).join(' ')))
    }
    if (t === 'sort') {
      const cols = g.key === 't4' ? [1, 2, 3, 4] : g.key === 't23' ? [2, 3] : g.a.concat(g.b)
      const each = cols.length > 2 ? 2 : 4
      const src = EASY
      const seen = new Set()
      const out = cols.flatMap(v => { const got = []; for (const e of shuffle(src.filter(x => sideOf(g, x.s) === v), seed + 'o' + v).concat(shuffle(SYL.filter(x => x.hard && sideOf(g, x.s) === v), seed + 'oo' + v))) { if (got.length < each && !seen.has(bare(e.s))) { got.push(e.s); seen.add(bare(e.s)) } } return got })
      return [mk(shuffle(out, seed + 'o').join(' '), { cols })]
    }
    if (t === 'link') {
      const got = []
      for (const x of shuffle(EASY.filter(e => sideOf(g, e.s)).flatMap(e => e.zi.filter(z => z.print).map(z => ({ text: z.z + e.s, han: z.z, ans: e.s, sub: sideOf(g, e.s) }))), seed + 'l')) {
        if (got.length < 4 && !got.some(y => y.han === x.han || y.ans === x.ans) && got.filter(y => y.sub === x.sub).length < 2) got.push(x)
      }
      return got.length < 4 ? [] : [mk(got.map(x => x.ans).join(' '), { hans: shuffle(got.map(x => x.han), seed + 'l2'), pairs: got.map(x => [x.ans, x.han]) })]
    }
    return null
  }
  /* 单独读准那一行：先用好认的音，不够 5 个再补 */
  function rows(g, v, seed) {
    if (v === 'er') return shuffle(['ér', 'ěr', 'èr'], seed)
    const all = shuffle(SYL.filter(e => sideOf(g, e.s) === v), seed + 's' + v)
    return all.filter(e => !e.hard).concat(all.filter(e => e.hard)).slice(0, 5).map(e => e.s)
  }
  const MADE = ['circle', 'frow', 'srow', 'sort', 'link']

  /* 抽 n 道：字母尽量不重样，这张卷上出现过的音不再出，最近几天考过的放后面 */
  function pick(t, k, n, ctx, pt) {
    const du = k >= DU
    const g = k >= FEN && !du ? groupOf(k, pt) : null
    const seed = ctx.seed + t + k + (g ? pt : '')
    if (g && MADE.includes(t)) return fenMake(t, g, n, seed)
    if (t === 'row') {
      /* 字母少的课来两三遍，读满一行 */
      const own = LESSONS[k - 1].letters
      const all = own.length > 4 ? [own] : own.length > 2 ? [own, own] : [own, own, own]
      let out = []
      all.forEach((x, i) => { const one = shuffle(x, seed + i); out = out.concat(out.length && out[out.length - 1] === one[0] ? one.reverse() : one) })
      return [{ t, text: out.join(' '), lesson: k, pt: '', cat: 'zi' }]
    }
    if (t === 'home') {
      const out = [1, 2, 3, 4].flatMap(tone => shuffle(VOWELS.filter(v => toneOf(v) === tone), seed).slice(0, 2))
      return [{ t, text: shuffle(out, seed + 'x').join(' '), lesson: k, pt: '', cat: 'diao' }]
    }
    if (t === 'uv') {
      const all = shuffle(bank('uvp', 5), seed)
      const half = u => all.filter(x => x.pt === u).filter((x, i, a) => a.findIndex(y => bare(y.text) === bare(x.text)) === i).slice(0, 3)
      return [{ t, text: shuffle(half('u').concat(half('ü')), seed + 'x').map(x => x.text).join(' '), lesson: k, pt: '', cat: 'pin' }]
    }
    if (t === 'mix') {
      const out = [[2, 3], [4, 5], [6, 7, 8], [9, 10, 11], [12], [13]].map(a => pick('syl', a[hash(seed + a) % a.length], 1, ctx)[0].text) /* 六部分各来一个 */
      return [{ t, text: shuffle(out, seed + 'x').join(' '), lesson: k, pt: '', cat: 'pin' }]
    }
    const rank = x => (ctx.recent && ctx.recent.has(x.text) ? 4 : 0) + (x.far || 0)
    let list = shuffle(g ? fenBank(t, g) : bank(t, k), seed)
    if (pt && !g && !du) { const same = list.filter(x => x.pt === pt); if (same.length) list = same }
    list = list.map((x, i) => [rank(x), i, x]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2])
    const out = []
    const seen = Object.create(null)
    const sound = x => du ? x.text : x.han && x.ans && t === 'fill' ? x.han : x.ans || x.text
    const two = x => g && (x.opts || (t === 'pair' ? x.text.split(' ') : null))
    const both = x => two(x).slice().sort().join('/') /* 同样两个音不圈两回 */
    while (out.length < n) {
      let best = null
      let score = Infinity
      for (const x of list) {
        if (out.includes(x)) continue
        const free = !ctx.used.has(sound(x)) && !(x.han && ctx.used.has(x.han))
        const s = (seen[g || du ? x.sub : x.pt] || 0) + (free ? 0 : 100) + (two(x) && ctx.used.has(both(x)) ? 10 : 0)
        if (s < score) { best = x; score = s }
      }
      if (!best || (score >= 100 && out.length && n > 1 && t !== 'letter')) break
      out.push(best)
      const mark = g || du ? best.sub : best.pt
      seen[mark] = (seen[mark] || 0) + 1
      ctx.used.add(sound(best))
      if (two(best)) ctx.used.add(both(best))
      if (best.han) ctx.used.add(best.han)
    }
    return out.map(x => {
      const { far, sub, ...it } = x
      if (it.hans) it.hans = shuffle(it.hans, seed + it.text)
      return it.opts ? { ...it, opts: shuffle(it.opts, seed + it.text) } : it
    })
  }

  /* ---------- 一种题一栏：标题、提示 ---------- */

  const HEAD = {
    row: ['一口气读', k => k === 1 ? '卡住的圈出来' : k < 9 ? '读得又轻又短，卡住的圈出来' : '读得又快又准，卡住的圈出来'],
    syl: ['直接读', k => k === 1 ? '看准声调再读' : k === 4 ? '有两个音的，也有三个音的，先在心里拼' : '先在心里拼，再一口读出来'],
    whole: ['整个读', () => '不拼，看到就读'], word: ['读词语', () => '读完说一说意思'], mix: ['大混读', () => '前面学过的都在里面，一口气读完'],
    pick: ['分一分', () => '选对的读音，圈出来'], ear: ['听一听', () => '听到哪个，圈哪个'], home: ['送回家', () => '按声调写到格子里，每格两个'],
    uv: ['分一分', () => '里面的 u 读 u 还是读 ü？写到格子里'], uvp: ['读 u 还是读 ü', () => '圈出来'],
    fill: ['', k => k < 9 ? '看着汉字，填上少的那个字母' : '看着汉字，填上后半边，声调也要标'],
    mark: ['戴声调帽', () => '按写的声调标上去'], dict: ['听写', () => '听一个，写一个，声调也要标'], letter: ['认一认', () => '看到就读'],
    trace: ['认一认，写一写', () => '指着读三遍，描两个，自己写一个'], tone4: ['跟着手势读', () => ''], join: ['拼一拼', () => '两只手碰一下，两个音连成一个'],
    drop: ['摘掉两点', () => 'ü 见到 j q x，两点摘下来，写成 u，还读 ü'], pair: ['成对读', () => '舌尖顶住的是前一个，舌头在后面的是后一个']
  }
  const HEAD2 = {
    circle: ['找一找', () => '一行里有 3 个，都圈出来'], frow: ['打乱读', () => '一口气读，卡住的圈出来'], srow: ['单独读准', () => '一行一行读，慢一点，每个都读准'],
    pair: ['成对读', () => '两个挨着读，听得出不一样才算对'], sort: ['送回家', () => '一个一个读，写到自己的家里'], link: ['连一连', () => '拼音和汉字连起来'],
    mean: ['选意思', () => '读准声调，圈出对的字'], hmark: ['听音标调', () => '听一听是第几声，把声调标上去'], twist: ['绕口令', () => '先慢慢读准，再读快一点'],
    dletter: ['默写', () => '听提示，写字母'], mixed: ['混在一起读', () => '一个词里两边都有，慢慢读'], word: ['读词语', () => '读完说一说意思'],
    fill: ['', () => ''], syl: ['直接读', () => '看准了再读']
  }
  function head(t, k) {
    if (k >= DU) return { label: U.HEAD[t][0], tip: U.HEAD[t][1] }
    if (k >= FEN && t === 'fill') return { label: k === 17 ? '补上 n 还是 ng' : k === 18 ? '补韵母' : '补声母', tip: k === 18 ? '看着汉字，填上后半边，声调也要标' : '看着汉字，填上少的那一点' }
    if (k >= FEN && HEAD2[t]) return { label: HEAD2[t][0], tip: HEAD2[t][1](k) }
    const h = HEAD[t]
    return { label: t === 'fill' ? (k === 4 ? '补中间的音' : k < 9 ? '补声母' : '补韵母') : h[0], tip: h[1](k) }
  }

  /* 题装进一张卷：一种题一组 */
  function paper(l) {
    const groups = []
    let n = 0
    return {
      groups,
      add(label, tip, items, more) {
        if (!items.length) return
        groups.push({ id: 'g' + (groups.length + 1), direction: l ? l.dir : 'py-' + items[0].lesson, label, tip, phase: 'independent', pass: true, ...more,
          items: items.map(x => ({ id: String(++n), kind: 'course', ...x })) })
      },
      spec(k, spec, ctx, more) {
        const rest = []
        let half = more.half
        const put = (label, tip, items, extra) => {
          if (!items.length) return
          this.add(label, tip, items, { role: more.role, phase: more.phase || 'independent', ...(half ? { half } : {}), ...extra })
          half = null
        }
        Object.keys(spec).forEach(t => {
          const h = t === 'back' ? { label: '再读一遍', tip: '前面几课学过的' } : head(t, k)
          const items = t === 'back' ? backItems(k, spec[t], ctx) : pick(t, k, spec[t], ctx, more.pt)
          /* 每日一张：只有一两道的题型合成一栏，每题前面写清楚做什么，省出地方 */
          if (more.merge && ['pick', 'fill', 'dict', 'uvp', 'dletter'].includes(t) && spec[t] < 3) rest.push(...items)
          else put(h.label, h.tip, items)
        })
        put('分一分，写一写', '看清前面的小字再做', rest, { mixed: true })
      }
    }
  }
  /* 一组一张纸，四步：单独读准 → 成对读 → 放进词里 → 混在一起。[这一步叫什么, 出什么] */
  function fenSpec(g, small) {
    if (small) {
      if (g.side === 'shape') return { circle: 2, frow: 1, pick: 2, word: 1, mixed: 1, dletter: 2 }
      if (g.side === 'ini') return { srow: 2, pair: 1, ear: 2, pick: 1, mixed: 1, fill: 1, twist: 1 }
      if (g.side === 'fin') return { srow: 2, pair: 1, ear: 2, pick: 1, mixed: 1, fill: 2 }
      if (g.side === 'er') return { srow: 2, pair: 2, ear: 2, word: 2, dict: 1 }
      if (g.key === 't23') return { srow: 1, pair: 2, ear: 2, mixed: 1, hmark: 2 }
      if (g.key === 't4') return { srow: 2, sort: 1, mean: 3, hmark: 2 }
      return { word: 3, mean: 2, hmark: 3 }
    }
    if (g.side === 'shape') return [['看准样子', { circle: 4, frow: 1 }], ['成对读', { pair: 3 }], ['放进词里', { pick: 4, word: 3 }], ['混在一起', { mixed: 3, dletter: g.a.length }]]
    if (g.side === 'er') return [['单独读准', { srow: 2 }], ['成对读', { pair: 3, ear: 4 }], ['放进词里', { word: 3, dict: 2 }]]
    if (g.key === 't23') return [['单独读准', { srow: 2 }], ['成对读', { pair: 3, ear: 4 }], ['放进词里', { word: 3 }], ['混在一起', { mixed: 3, sort: 1, hmark: 3 }]]
    if (g.key === 't4') return [['单独读准', { srow: 3 }], ['分一分', { sort: 1 }], ['放进词里', { word: 3, mean: 6 }], ['混在一起', { hmark: 6 }]]
    if (g.key === 'two') return [['连着读', { word: 6 }], ['选意思', { mean: 4 }], ['听着写', { hmark: 6 }]]
    const mid = { word: 3, pick: 4 }
    if (g.side === 'fin') return [['单独读准', { srow: 2 }], ['成对读', { pair: 3, ear: 4 }], ['放进词里', mid], ['混在一起', { mixed: 3, fill: 2, ...(g.lesson === 18 ? { link: 1 } : { sort: 1 }) }]]
    return [['单独读准', { srow: 2 }], ['成对读', { pair: 3, ear: 4 }], ['放进词里', { word: 3, pick: 2 }], ['混在一起', { mixed: 3, fill: 2, ...(g.lesson === 16 ? { sort: 1 } : {}), twist: g.lesson === 16 ? 1 : 2 }]]
  }
  const STEP = ['①', '②', '③', '④']
  /* 第 20～31 课：一整张 */
  function duGroups(l, seed, recent, only) {
    if (l.days) return storyGroups(l, seed, only)
    const ctx = newCtx(seed, recent)
    const p = paper(l)
    l.steps.forEach(([name, spec], i) => p.spec(l.n, spec, ctx, { role: 'today', half: STEP[i] + ' ' + name }))
    if (l.n === 24) p.groups.forEach(byLength)
    return p.groups
  }
  /* 句子从短到长 */
  function byLength(g) {
    const ids = g.items.map(it => it.id)
    g.items = g.items.slice().sort((a, b) => a.text.split(' ').length - b.text.split(' ').length).map((it, i) => ({ ...it, id: ids[i] }))
  }
  /* 短文：一篇一组，文章是第一题，后面跟三个小问题。only：每日一张一天只出一篇 */
  function storyGroups(l, seed, only) {
    const p = paper(l)
    l.steps.forEach(([name], i) => {
      if (only !== undefined && only !== i) return
      const list = S.pinyinDuData.STORY[i ? 'H' : 'P']
      const at = hash(seed + 'story' + i) % list.length
      const x = list[at]
      const mk = (t, text, more) => ({ t, text, lesson: l.n, pt: 'sent', cat: CAT[t], ...more })
      p.add(name, i ? '认识的字直接读，不认识再看拼音' : '读两遍，再做下面的小题', [mk(i ? 'ruby' : 'story', i ? x.han : x.py, { name: x.name, han: x.han, aud: 'sto-' + (i ? 'h' : 'p') + '-' + at, ...(i ? { ruby: x.ruby, titleRuby: x.titleRuby } : { title: x.title }) })]
        .concat(x.q.map((q, j) => mk('sq', i ? q.han : q.py, { han: q.han, judge: q.t === 'judge', ...(i ? { ruby: q.ruby } : {}),
          ...(q.t === 'judge' ? { ans: q.ans } : { ans: q.opts[0][0], opts: shuffle(q.opts.map(o => o[0]), seed + j + i).map(h => { const o = q.opts.find(y => y[0] === h); return i ? { h: o[0], ruby: o[2] } : { h: o[0], py: o[1] } }) }) }))),
        { role: 'today', half: STEP[i] + ' ' + name })
    })
    return p.groups
  }
  function fenGroups(k, key, seed, recent) {
    const g = groupOf(k, key)
    const ctx = newCtx(seed, recent)
    const p = paper(LESSONS[k - 1])
    fenSpec(g).forEach(([name, spec], i) => p.spec(k, spec, ctx, { role: 'today', half: STEP[i] + ' ' + name, pt: key }))
    return p.groups
  }
  /* 8 题小测：每组抽几题。题上带着是哪一组（pt），错在哪组就练哪组 */
  function fenQuiz(l, ctx) {
    return l.groups.flatMap(g => Object.keys(g.quiz).flatMap(t => pick(t, l.n, g.quiz[t], ctx, g.key)))
  }

  /* 前面课学过的音，来几个（一课一个，轮着来） */
  function backItems(k, n, ctx) {
    const from = shuffle(Array.from({ length: k - 2 }, (_, i) => String(i + 2)), ctx.seed + 'back')
    return Array.from({ length: n }, (_, i) => pick('syl', Number(from[i % from.length]), 1, { ...ctx, seed: ctx.seed + i }, undefined)[0])
  }
  const READ = ['row', 'syl', 'whole', 'word', 'mix', 'back']
  function split(spec) {
    const a = {}
    const b = {}
    Object.keys(spec).forEach(t => { (READ.includes(t) ? a : b)[t] = spec[t] })
    return [a, b]
  }
  function quizItems(l, ctx) { return l.fen ? fenQuiz(l, ctx) : Object.keys(l.quiz).flatMap(t => pick(t, l.n, l.quiz[t], ctx)) }
  function newCtx(seed, recent) { return { seed: String(seed), used: new Set(), recent } }
  function lower(l) { return l.known.ear ? '听和写' : l.known.pick || l.known.uv ? '分和写' : '写' }
  function nextName(l) { return l.n < LESSONS.length ? '就去第 ' + (l.n + 1) + ' 课' : '这 ' + LAST + ' 课就学完了' }

  /* 「已经学过」一整张：小测 6 题 + 读 + 分和写 */
  function known(k, seed, recent) {
    const l = LESSONS[k - 1]
    const ctx = newCtx(seed, recent)
    const p = paper(l)
    p.add('小测', '6 题全对，' + nextName(l) + '，下面不用做', quizItems(l, ctx), { role: 'quiz' })
    const [a, b] = split(l.known)
    p.spec(k, a, ctx, { role: 'today', phase: 'check', half: '上半张 · 读' })
    p.spec(k, b, ctx, { role: 'today', phase: 'check', half: '下半张 · ' + lower(l) + '（可以改天再做）' })
    return p.groups
  }

  /* 「第一次学」第 page 张 */
  function first(k, page, seed) {
    const l = LESSONS[k - 1]
    const segs = l.pages[page] || l.pages[0]
    const p = paper(l)
    const mk = (t, s, more) => { const x = parse(s); return { t, text: s, lesson: k, pt: x ? (x.lesson === k ? x.pt : '3') : s, cat: CAT[t], ...more } }
    segs.forEach((g, i) => {
      const half = segs.length > 1 ? (i ? '下半张 · ' : '上半张 · ') + g.letters + (i ? '（可以改天再做）' : '') : undefined
      const h = head('trace', k)
      p.add(h.label, h.tip, g.letters.split(' ').map(x => ({ t: 'trace', text: x, lesson: k, pt: x, cat: 'zi' })), { role: 'first', half })
      if (g.tones) p.add('跟着手势读', g.tip, g.tones.split(' ').map(v => ({ t: 'tone4', text: [1, 2, 3, 4].map(n => withTone(v, n)).join(' '), lesson: k, pt: v, cat: 'diao' })), { role: 'first' })
      if (g.join) {
        const all = shuffle(g.pool.split('|'), seed + 'join' + i)
        const got = []
        g.by.split(' ').forEach(want => {
          const hit = all.find(x => {
            if (got.includes(x)) return false
            const a = x.split(' ')
            const z = parse(joined(a))
            return want === '2' ? a.length === 2 : want === '3' ? a.length === 3 : want === 'iao' ? a.length === 3 && z.fin === 'ao' : a.length === 2 && (z.ini === want || z.fin === want)
          })
          if (hit) got.push(hit)
        })
        const three = got.concat(g.demo).some(x => x.split(' ').length === 3)
        p.add('拼一拼', g.tip || (three ? '两个音碰一下；三个音点三下，中间的不能丢' : HEAD.join[1]()),
          got.map(x => mk('join', joined(x.split(' ')), { parts: x.split(' ') })), { role: 'first', demo: g.demo.split(' ') })
      }
      if (g.drop) p.add(HEAD.drop[0], HEAD.drop[1](), g.drop.split(' ').slice(1).map(x => ({ t: 'drop', text: x + 'u', lesson: k, pt: x, cat: 'xie', ini: x, ans: x + 'u' })), { role: 'first', demo: [g.drop.split(' ')[0]] })
      if (g.whole) {
        const all = shuffle(g.whole.split(' '), seed + 'whole' + i)
        const out = all.filter((x, j) => all.findIndex(y => bare(y) === bare(x)) === j).concat(all.filter((x, j) => all.findIndex(y => bare(y) === bare(x)) !== j)).slice(0, g.wn)
        const h2 = head('whole', k)
        p.add(h2.label, h2.tip, out.map(x => mk('whole', x)), { role: 'first' })
      }
      if (g.extra) p.add(g.extra[0], g.extra[1], shuffle(g.extra[2].split(' '), seed + 'extra').slice(0, g.extra[3]).map(x => mk('syl', x)), { role: 'first' })
      if (g.pair) p.add(HEAD.pair[0], HEAD.pair[1](), shuffle(g.pair.split('|'), seed + 'pair').slice(0, 2).map(x => ({ t: 'pair', text: x, lesson: k, pt: 'ang', cat: 'pin' })), { role: 'first' })
      if (g.mark) {
        const h2 = head('mark', k)
        p.add(h2.label, '先找 a，再找 o e，i u 一起标后面', g.mark.split(' ').map((f, j) => {
          const tone = hash(seed + f + j) % 4 + 1
          return { t: 'mark', text: withTone(f, tone), show: f, tone, ans: withTone(f, tone), lesson: k, pt: f, cat: 'diao' }
        }), { role: 'first' })
      }
    })
    /* 一组字母一张纸，下面还空着：打乱再认一遍，读几个词 */
    if (k > 1 && p.groups.reduce((n, g) => n + g.items.length, 0) < 11) {
      const ctx = newCtx(seed + 'more')
      p.add('打乱再认', '卡住的圈出来', pick('row', k, 1, ctx), { role: 'first' })
      const words = pick('word', k, 3, ctx)
      p.add(head('word', k).label, '先拼一拼，再连起来读', words, { role: 'first' })
    }
    return p.groups
  }
  /* 拼到一起的写法：j + ǘ → jú */
  function joined(a) {
    const s = a.join('')
    return withTone(bare(s), toneOf(s))
  }

  /* ---------- 进度：全部从打过分的卷推出来 ---------- */

  function resultOf(marks, sheet, item) {
    const r = marks[sheet.id] && marks[sheet.id][item.id] && marks[sheet.id][item.id].result
    return r === 'ok' ? 'ok' : r === 'miss' || r === 'hint' ? 'miss' : null
  }
  function rated(sheet, marks) {
    return Object.values(marks[sheet.id] || {}).some(m => ['ok', 'miss', 'hint'].includes(m && m.result))
  }
  function keyOf(e) { return e.t + '|' + e.lesson + '|' + e.pt }

  /* 这道题考到了哪几个点。idx：打分时点了里面哪几个音，没点到就是全部 */
  function points(item, idx) {
    const cut = item.text.split(' ')
    if (item.lesson >= DU) {
      const t = item.t in U.DOWN ? U.DOWN[item.t] : item.t
      return t ? [{ t, lesson: t === 'sent' ? 24 : item.lesson, pt: t, text: (idx && idx.length ? idx.map(i => cut[i]).filter(Boolean).join(' ') : item.han && item.t !== 'ruby' && item.t !== 'story' ? item.han : item.name || item.text) }] : []
    }
    if (item.lesson >= FEN) {
      /* 整行的题错了，换成小题再考 */
      const t = { frow: 'circle', srow: 'pair', sort: item.pt === 't4' ? 'hmark' : 'ear', link: 'fill', twist: 'pair' }[item.t] || item.t
      const small = t === 'pair' && item.pt === 't4' ? 'hmark' : t
      return [{ t: small, lesson: item.lesson, pt: item.pt, text: (idx && idx.length ? idx.map(i => cut[i]).filter(Boolean).join(' ') : item.han || item.text) }]
    }
    const at = idx && idx.length ? idx : cut.map((_, i) => i)
    const one = (t, s) => { const x = parse(s); return x && { t: x.lesson === 1 && t === 'word' ? 'syl' : t, lesson: x.lesson, pt: x.pt, text: s } }
    const map = fn => at.map(i => cut[i]).filter(Boolean).map(fn).filter(Boolean)
    if (item.t === 'row' || item.t === 'trace') return map(x => ({ t: 'letter', lesson: LEVEL[x] || item.lesson, pt: x, text: x }))
    if (item.t === 'word') return map(s => toneOf(s) ? one('word', s) : null).concat(at.every(i => !toneOf(cut[i] || '')) ? [{ t: 'word', lesson: item.lesson, pt: item.pt, text: item.text }] : [])
    if (['mix', 'home', 'tone4', 'pair'].includes(item.t)) return map(s => one('syl', s))
    if (item.t === 'uv') return map(s => ({ t: 'uvp', lesson: 5, pt: parse(s).fin, text: s }))
    if (item.t === 'join' || item.t === 'whole') { const e = one('syl', item.text); return e ? [e.lesson >= 6 && e.lesson <= 8 && WHOLE.has(bare(item.text)) ? { ...e, t: 'whole' } : e] : [] }
    if (item.t === 'drop') return [{ t: 'uvp', lesson: 5, pt: 'ü', text: item.text }]
    return [{ t: item.t, lesson: item.lesson, pt: item.pt, text: item.text }]
  }

  /* 改版前 14 课的错题，换成新题型接着考 */
  function fromOld(entry) {
    const text = entry.text
    if (LEVEL[text] && !toneOf(text)) return { t: 'letter', lesson: LEVEL[text], pt: text }
    const all = text.split(' ').map(parse).filter(Boolean)
    if (!all.length) return null
    const top = all.reduce((a, b) => b.lesson > a.lesson ? b : a)
    return { t: all.length > 1 && top.lesson > 1 ? 'word' : 'syl', lesson: top.lesson, pt: top.pt }
  }

  /* ---------- 25 课改成 31 课（2026-12-25）：以前出的卷换成新课号 ----------
   * 存着的卷不改，读的时候换（pinyin-storage read）；新卷的 plan 带 of: 31，不用换。
   * 原来第 2～5 课一课两三组字母，一张卷对着两三课：plan.lesson 是头一课，also 是后面的。 */
  const SPLIT = { 1: [1], 2: [2, 3], 3: [4, 5], 4: [6, 7, 8], 5: [9, 10, 11], 6: [12], 7: [13] }
  const newOf = n => SPLIT[n] || [n + 6]
  const upMemo = new WeakMap()
  function up(sheet) {
    if (!sheet || !sheet.plan || sheet.plan.v !== 2 || sheet.plan.of) return sheet
    if (upMemo.has(sheet)) return upMemo.get(sheet)
    const text = s => typeof s === 'string' ? s.replace(/第 (\d+) 课/g, (m, n) => n < 26 ? '第 ' + newOf(Number(n)).join('、') + ' 课' : m).replace(/前 25 课/g, '这 31 课') : s
    const dir = d => { const m = /^py-(\d+)$/.exec(d || ''); return m ? 'py-' + newOf(Number(m[1]))[0] : d }
    const itemAt = it => {
      if (!it.lesson) return it.lesson
      if (it.lesson > 7) return it.lesson + 6
      if (['uvp', 'uv', 'drop'].includes(it.t)) return 5
      const whole = S.pinyinLetters.WHOLE.find(w => w.id === it.pt)
      return LEVEL[it.pt] && newOf(it.lesson).includes(LEVEL[it.pt]) ? LEVEL[it.pt] : it.pt === '3' ? 4 : whole ? whole.lesson : newOf(it.lesson)[0]
    }
    const { lesson, page, ...rest } = sheet.plan
    let to = newOf(lesson)
    /* 第 4、5 课「第一次学」原来就是一组一张 */
    if (rest.stage === 'first' && (lesson === 4 || lesson === 5)) to = [to[page || 0]]
    const plan = { ...rest, of: LAST, lesson: to[0], ...(to.length > 1 ? { also: to.slice(1) } : {}) }
    if (page !== undefined) plan.page = lesson < 8 ? 0 : page
    const out = { ...sheet, plan, focus: dir(sheet.focus), title: text(sheet.title), reason: text(sheet.reason),
      groups: sheet.groups.map(g => ({ ...g, direction: dir(g.direction), label: text(g.label), tip: text(g.tip), items: g.items.map(it => ({ ...it, lesson: itemAt(it) })) })) }
    if (rest.stage === 'first' && lesson !== to[0] && to.length === 1) out.title = LESSONS[to[0] - 1].title
    upMemo.set(sheet, out)
    return out
  }
  /* 这张卷是哪一课；管两三课的老卷把几课的字母、讲法合在一起，重印出来和原来一样 */
  function lessonFor(sheet) {
    const plan = sheet.plan
    const l = LESSONS[plan.lesson - 1]
    if (!plan.also) return l
    const all = [l].concat(plan.also.map(n => LESSONS[n - 1]))
    const flat = k => all.flatMap(x => x[k]).filter((x, i, a) => a.findIndex(y => y[0] === x[0]) === i)
    return { ...l, ns: all.map(x => x.n), letters: all.flatMap(x => x.letters), teach: flat('teach'), wrong: flat('wrong') }
  }

  /* know：家长标的「已学」和孩子的年级（js/pinyin-storage.js）。
     { on: { 课号: 哪天标的，一次标一串的是 '' }, off: { 课号: 哪天取消的 }, grade } */
  function course(sheets, marks, date, know) {
    const lessons = LESSONS.map(l => ({ n: l.n, passed: null, weak: [], done: new Set(), tries: Object.create(null), tested: false, need: false, pages: new Set(), days: 0, stage: null, cats: [], seen: null, rated: null, again: null }))
    const pool = Object.create(null)
    const recent = new Set()
    let last = null

    const old = P.course(sheets, marks, date)
    const solid = P.derive(sheets, marks, date)
    LESSONS.filter(l => l.du && l.old).forEach(l => { if (l.old.every(id => solid[id] && solid[id].streak >= 2)) lessons[l.n - 1].passed = 'old' })
    LESSONS.filter(l => l.fen).forEach(l => {
      const at = lessons[l.n - 1]
      const known = l.groups.filter(g => g.old && g.old.every(id => solid[id] && solid[id].streak >= 2))
      if (known.length && known.length === l.groups.filter(g => !g.extra).length) at.passed = 'old'
    })
    LESSONS.filter(l => l.pages).forEach((l, i) => {
      if (l.old.every(n => {
        const s = solid[D.lessons[n - 1].directions[0]]
        return old.tested[n] === 'ok' || old.taught.has(n) || (s && s.streak >= 2)
      })) lessons[i].passed = 'old'
    })
    old.open.forEach(e => { const x = fromOld(e); if (x) pool[keyOf(x)] = { ...x, stage: e.stage, due: e.due, n: e.n, text: e.text, first: null, last: null } })
    if (old.last) last = old.last

    const list = sheets.map(up).filter(s => s.plan && s.plan.v === 2 && s.date < date && rated(s, marks))
      .sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id))
    for (const sheet of list) {
      if (!last || sheet.date > last) last = sheet.date
      const hits = []
      const misses = []
      let quizMiss = 0
      let quizDone = 0
      let todayMiss = 0
      const cats = {}
      for (const g of sheet.groups) for (const it of g.items) {
        const r = resultOf(marks, sheet, it)
        if (!r) continue
        if (sheet.date >= P.addDays(date, -7)) it.text.split(' ').concat(it.text).forEach(x => recent.add(x))
        if (it.lesson && lessons[it.lesson - 1]) lessons[it.lesson - 1].seen = sheet.date
        const m = marks[sheet.id][it.id]
        ;(r === 'ok' ? hits : misses).push(...points(it, r === 'miss' && Array.isArray(m.syl) ? m.syl : null))
        if (g.role === 'quiz') { quizDone++; if (r === 'miss') quizMiss++ }
        if (r === 'miss' && (g.role === 'today' || g.role === 'quiz')) { todayMiss++; cats[it.cat] = (cats[it.cat] || 0) + 1 }
      }
      const wrongKeys = new Set(misses.map(keyOf))
      hits.forEach(e => {
        const x = pool[keyOf(e)]
        if (!x || !x.stage || wrongKeys.has(keyOf(e)) || sheet.date < x.due) return
        if (x.stage === 1) Object.assign(x, { stage: 2, due: P.addDays(sheet.date, 3) })
        else Object.assign(x, { stage: 0, due: null })
      })
      wrongKeys.forEach(key => {
        const same = misses.filter(e => keyOf(e) === key)
        const x = pool[key]
        const texts = (x && x.texts || []).concat(same.map(e => e.text)).filter((t, i, a) => a.indexOf(t) === i)
        pool[key] = { ...same[0], stage: 1, due: P.addDays(sheet.date, 1), n: (x ? x.n : 0) + 1, texts, first: x && x.first || sheet.date, last: sheet.date }
      })
      if (sheet.plan.stage === 'mix' || sheet.plan.stage === 'keep') continue /* 混着练的卷只管错题，不改哪一课过没过 */
      /* 拆课以前的一张卷管两三课（also），一起算 */
      for (const now of [sheet.plan.lesson].concat(sheet.plan.also || []).map(n => lessons[n - 1])) {
        if (now) { now.rated ||= sheet.date; now.again = sheet.date }
        if (!now || now.passed) continue
        const stage = sheet.plan.stage
        if (now.n >= DU) {
          const days = LESSONS[now.n - 1].days
          now.stage = 'practice'
          now.days++
          /* 第 25 课两篇短文：哪篇错 2 题以内，哪篇就算读过 */
          if (days) sheet.groups.filter(g => g.role === 'today').forEach(g => { if (g.items.some(it => resultOf(marks, sheet, it)) && g.items.filter(it => resultOf(marks, sheet, it) === 'miss').length <= 2) now.pages.add(g.items[0].t === 'ruby' ? 1 : 0) })
          if (days ? now.pages.size === days : todayMiss <= 2) now.passed = 'ok'
          else if (now.days >= (days ? 4 : 3)) now.passed = 'moved'
          continue
        }
        if (now.n >= FEN) {
          /* 分清楚：小测错在哪组就练哪组；一组一张，错 2 题以内算分清了；最多练 3 天 */
          const bad = new Set()
          for (const g of sheet.groups) for (const it of g.items) if (g.role === 'quiz' && resultOf(marks, sheet, it) === 'miss') bad.add(it.pt)
          if (stage === 'start' || stage === 'quiz') {
            now.tested = true
            now.stage = 'start'
            now.weak = LESSONS[now.n - 1].groups.map(g => g.key).filter(x => bad.has(x))
            now.weak.forEach(x => now.done.delete(x))
          } else if (stage === 'practice' || stage === 'group') {
            const key = sheet.plan.group
            now.tries[key] = (now.tries[key] || 0) + 1
            if (todayMiss <= 2) now.done.add(key)
            if (now.tested) { now.days++; now.stage = 'practice' }
          }
          if (now.tested) {
            if (now.weak.every(x => now.done.has(x))) now.passed = now.weak.length ? 'ok' : 'quiz'
            else if (now.days >= 3) now.passed = 'moved'
          }
          continue
        }
        if (stage === 'first') {
          now.need = true
          now.pages.add(sheet.plan.page)
          now.days = 0
          now.stage = 'first'
        } else if (['start', 'known', 'practice', 'redo'].includes(stage)) {
          const quiz = stage === 'start' || stage === 'known'
          now.cats = Object.keys(cats).sort((a, b) => cats[b] - cats[a])
          if (quiz ? quizDone && !quizMiss : todayMiss <= 2) now.passed = quiz ? 'quiz' : 'ok'
          else {
            now.days++
            now.stage = stage
            if (stage === 'start' && quizMiss >= 4 && !now.pages.size) now.need = true
            if (now.days >= 3) now.passed = 'moved'
          }
        }
      }
    }
    const open = Object.values(pool).filter(e => e.stage > 0)
    const due = open.filter(e => e.due <= date).sort((a, b) => a.due.localeCompare(b.due) || keyOf(a).localeCompare(keyOf(b)))
    return { lessons, pool, open, due, recent, last, newest: learn(lessons, know || {}, date) }
  }

  /* 哪几课算学过：以前过了、打过这课的分、家长标的、二年级以上的前 13 课。家长取消的不算，取消以后又打过分才算回来。
     返回 7 天内新学的那课（一次标了好几课的不算新课） */
  function learn(lessons, know, date) {
    const on = know.on || {}
    const off = know.off || {}
    const count = {}
    Object.values(on).forEach(d => { count[d] = (count[d] || 0) + 1 })
    let newest = null
    lessons.forEach(l => {
      const mark = on[l.n]
      l.known = mark !== undefined && mark !== null || know.grade >= 2 && l.n < FEN
      l.learned = Boolean(l.passed || l.rated || l.known)
      if (off[l.n]) { l.known = false; l.learned = Boolean(l.again && l.again > off[l.n]) }
      const days = [mark && count[mark] <= 2 ? mark : null, off[l.n] ? l.again : l.rated].filter(Boolean).sort()
      l.since = l.learned && mark !== '' && days[0] || null
      if (l.since && l.since >= P.addDays(date, -7) && (!newest || l.since >= newest.since)) newest = l
    })
    return newest && newest.n
  }

  /* 今天该干什么 */
  function next(c, opts) {
    const now = c.lessons.find(l => opts && opts.by === 'passed' ? !l.passed && !l.known : !l.learned)
    if (!now) return { stage: 'keep', lesson: LAST }
    const l = LESSONS[now.n - 1]
    if (l.du) {
      const page = l.days ? [0, 1].find(i => !now.pages.has(i)) : undefined
      return { stage: now.stage ? 'practice' : 'start', lesson: now.n, ...(l.days ? { page } : {}) }
    }
    if (l.fen) {
      if (!now.tested) return { stage: 'start', lesson: now.n }
      const left = now.weak.filter(x => !now.done.has(x)).sort((a, b) => (now.tries[a] || 0) - (now.tries[b] || 0))
      return { stage: 'practice', lesson: now.n, group: left[0] }
    }
    const page = l.pages.findIndex((_, i) => !now.pages.has(i))
    if ((now.need || (opts && opts.first)) && page >= 0) return { stage: 'first', lesson: now.n, page }
    if (!now.stage) return { stage: 'start', lesson: now.n }
    if (now.stage === 'practice' || now.stage === 'redo') return { stage: 'redo', lesson: now.n, cats: now.cats }
    return { stage: 'practice', lesson: now.n }
  }

  /* ---------- 每日一张 ---------- */

  const REDO = { zi: { row: 1, letter: 4 }, pin: { syl: 4, word: 2, pick: 2 }, diao: { syl: 4 }, ting: { ear: 6 }, xie: { fill: 2, dict: 4 } }
  function redoSpec(l, cats) {
    const all = (cats.length ? cats : ['pin']).slice(0, 3)
    const spec = {}
    all.forEach(c => {
      let s = c === 'diao' ? (l.n === 1 ? { home: 1, syl: 4 } : { mark: 4 }) : REDO[c]
      if (l.n === 1 && c === 'pin') s = { syl: 4 }
      if (l.n === 5 && c === 'pin') s = { syl: 3, word: 2, uv: 1 }
      Object.keys(s).forEach(t => {
        if (t === 'fill' && !bank('fill', l.n).length) return
        spec[t] = Math.max(spec[t] || 0, all.length === 1 ? s[t] : Math.max(1, Math.round(s[t] / all.length * 1.2)))
      })
    })
    return spec
  }

  /* 以前学过的：哪课最久没碰就先抽哪课 */
  function oldItems(c, k, n, ctx) {
    const pass = c.lessons.filter(l => l.passed && l.n !== k).sort((a, b) => (a.seen || '').localeCompare(b.seen || '') || hash(ctx.seed + a.n) - hash(ctx.seed + b.n))
    if (!pass.length) return []
    const turn = ['syl', 'word', 'syl', 'letter']
    const out = []
    for (let i = 0; out.length < n && i < n * 3; i++) {
      const l = pass[i % pass.length].n
      const du = l >= DU ? U.KEEP[l] : null
      const gs = l >= FEN && !du ? shuffle(LESSONS[l - 1].groups.filter(g => !g.extra).map(g => g.key), ctx.seed + 'old' + i) : null
      const t = du ? du[i % du.length] : l === 1 ? 'syl' : gs ? (l === 19 ? 'word' : ['word', 'pair', 'pick'][i % 3]) : turn[i % 4]
      const got = pick(t, t === 'sent' ? 24 : l, 1, ctx, gs && (l === 19 ? 'two' : gs[0]))[0]
      if (got && !out.some(x => x.text === got.text)) out.push(got)
    }
    return out
  }

  const MIX_FROM = 3 /* 学过几课起默认出综合卷 */
  const MIX_N = 16
  const HAND_MAX = 4 /* 听和写合计最多几题 */
  const SENT_MAX = 2
  const isHand = t => ['ting', 'xie', 'yong'].includes(CAT[t]) || t === 'hmark'
  const errMax = n => n > 20 ? 10 : n > 10 ? 8 : 6
  /* 一课在综合卷里轮着出哪几种题：[题型, 哪一组]。read 自己读，hand 听和写。词语比单个音节多一倍 */
  function turns(k) {
    if (k >= DU) {
      const all = k === 25 ? [] : U.KEEP[k].map(t => [t]) /* 短文太长，不进综合卷 */
      return { read: all.filter(x => !isHand(x[0])), hand: all.filter(x => isHand(x[0])) }
    }
    if (k === 19) return { read: [['word', 'two'], ['pair', 't23'], ['mean', 't4']], hand: [['hmark', 't23'], ['hmark', 'two']] }
    if (k >= FEN) {
      const keys = LESSONS[k - 1].groups.filter(g => !g.extra).map(g => g.key)
      return { read: ['word', 'pair', 'pick'].flatMap(t => keys.map(g => [t, g])), hand: keys.map(g => ['ear', g]) }
    }
    if (k === 1) return { read: [['syl']], hand: [['dict'], ['ear']] }
    return { read: [['word'], ['syl'], ['word'], ['pick']], hand: [['dict'], ['ear'], ['fill']] }
  }
  /* 综合卷：到期错题 → 新学的 3 题 → 最久没练的补满 */
  function mixItems(c, sheets, date, ctx) {
    const out = { err: [], fresh: [], old: [], hand: [] }
    const used = new Set()
    const here = {}
    const sayOfItem = it => [it.t === 'fill' ? it.han : it.ans && it.opts || it.t === 'dict' ? it.ans : it.text, it.han].filter(Boolean)
    let hands = 0
    let sents = 0
    let total = 0
    const put = (list, t, k, pt, more) => {
      const hand = isHand(t)
      if (hand && hands >= HAND_MAX || t === 'sent' && sents >= SENT_MAX) return false
      const got = pick(t, k, 1, ctx, pt)[0]
      if (!got || sayOfItem(got).some(x => used.has(x))) return false
      sayOfItem(got).forEach(x => used.add(x))
      ;(hand ? out.hand : list).push({ ...got, ...more })
      here[k] = (here[k] || 0) + 1
      total++
      if (hand) hands++
      if (t === 'sent') sents++
      return true
    }
    /* 以前哪天出过哪课、每课读和写各出过几题：没打分的也算出过 */
    const last = {}
    const times = { read: {}, hand: {} }
    sheets.map(up).filter(s => s.plan && s.plan.v === 2 && s.date < date).forEach(s => s.groups.forEach(g => g.items.forEach(it => {
      if (!it.lesson) return
      if (!last[it.lesson] || s.date > last[it.lesson]) last[it.lesson] = s.date
      if (s.plan.stage === 'mix' && !it.again) { const x = times[isHand(it.t) ? 'hand' : 'read']; x[it.lesson] = (x[it.lesson] || 0) + 1 }
    })))
    const turn = (list, k, kind) => {
      const all = turns(k)[kind]
      for (let i = 0; i < all.length; i++) {
        const at = (times[kind][k] || 0) + k + i
        if (put(list, all[at % all.length][0], k, all[at % all.length][1])) { times[kind][k] = (times[kind][k] || 0) + i + 1; return true }
      }
      return false
    }

    const max = errMax(c.due.length)
    for (const e of c.due) {
      if (total >= max) break
      put(out.err, e.t, e.lesson, e.pt, { again: 1 })
    }
    if (c.newest) for (const kind of ['read', 'hand', 'read', 'read']) {
      if ((here[c.newest] || 0) >= 3) break
      turn(out.fresh, c.newest, kind)
    }
    const pass = c.lessons.filter(l => l.learned).map(l => l.n)
    const fill = (kind, until) => {
      const dead = new Set()
      while (until()) {
        const k = pass.filter(n => !dead.has(n)).sort((a, b) => (here[a] || 0) - (here[b] || 0) || (last[a] || '').localeCompare(last[b] || '') || hash(ctx.seed + kind + a) - hash(ctx.seed + kind + b))[0]
        if (!k) break
        if (!turn(out.old, k, kind)) dead.add(k)
      }
    }
    fill('hand', () => hands < HAND_MAX && total < MIX_N)
    fill('read', () => total < MIX_N)
    fill('hand', () => hands < HAND_MAX && total < MIX_N)
    return out
  }

  function daily(date, sheets, marks, options) {
    const o = options || {}
    const seed = String(o.seed || date)
    const id = o.id || date + '-daily'
    if (o.free) {
      /* 免费版不能打分：按顺序一天一课往后走 */
      const prev = sheets.map(up).filter(s => s.plan && s.plan.v === 2 && s.mode === 'daily' && s.date < date).sort((a, b) => a.date.localeCompare(b.date)).pop()
      const k = prev ? [prev.plan.lesson].concat(prev.plan.also || []).pop() % LAST + 1 : 1
      const l = LESSONS[k - 1]
      if (l.du) return wrap({ stage: 'paper', lesson: k }, duGroups(l, seed), '按顺序，今天练第 ' + k + ' 课。' + l.one)
      if (l.fen) {
        const key = l.groups[hash(date) % l.groups.length].key
        return wrap({ stage: 'group', lesson: k, group: key }, fenGroups(k, key, seed), '按顺序，今天练第 ' + k + ' 课的一组：' + groupOf(k, key).name + '。')
      }
      return wrap({ stage: 'known', lesson: k }, known(k, seed), '按顺序，今天练第 ' + k + ' 课。最上面 6 题全对，下面就不用做。')
    }
    const c = course(sheets, marks, date, o.know)
    const few = c.lessons.filter(l => l.learned).length < MIX_FROM
    const plan = next(c, { ...o, by: o.by || (few ? 'passed' : 'learned') })
    if (plan.stage === 'keep' || !few && o.want !== 'new' && !o.by) {
      if (!c.due.length && c.lessons.every(l => l.learned) && c.last && c.last >= P.addDays(date, -1)) return null
      return mix(c)
    }
    const k = plan.lesson
    const l = LESSONS[k - 1]
    if (plan.stage === 'first') {
      return wrap(plan, first(k, plan.page, seed), '这一课从头学：先看给家长那页的表，教孩子认字母，再做这张。' + (l.pages.length > 1 ? '这一课分 ' + l.pages.length + ' 天，今天是第 ' + (plan.page + 1) + ' 天。' : ''))
    }
    const ctx = newCtx(seed, c.recent)
    const p = paper(l)
    const errs = []
    for (const e of c.due) {
      if (errs.length >= 4) break
      if (plan.stage === 'redo' && e.lesson === k && plan.cats.includes(CAT[e.t])) continue /* 今天本来就在练这一类 */
      const got = pick(e.t, e.lesson, 1, ctx, e.pt)[0]
      if (got) errs.push(got)
    }
    const back = () => p.add('昨天和前几天错的', '换了新题，再试一次', errs, { role: 'err', mixed: true })
    let reason
    if (l.du) {
      if (l.days) storyGroups(l, seed, plan.page).forEach(g => { p.add(g.label, g.tip, g.items.map(({ id, ...it }) => it), { role: 'today' }) })
      else {
        p.spec(k, l.small, ctx, { merge: true, role: 'today', half: '今天这课' })
        if (k === 24) p.groups.forEach(byLength)
      }
      reason = l.one + (l.days ? '今天读一篇，明天读另一篇。' : plan.stage === 'start' ? '错 2 题以内，这课就过了。' : '上次错得多，换一张新题再练。这课最多连练 3 天。')
    } else if (l.fen && plan.stage === 'start') {
      p.add('小测', '8 题全对，' + nextName(l), quizItems(l, ctx), { role: 'quiz' })
      reason = l.one + '先测 8 题：全对就过，混哪组，明天就练哪组。'
    } else if (l.fen) {
      const g = groupOf(k, plan.group)
      p.spec(k, fenSpec(g, true), ctx, { merge: true, role: 'today', half: '今天练 ' + g.name, pt: g.key })
      reason = '小测里「' + g.name + '」混了，今天专门练这组。错 2 题以内就算分清了。'
    } else if (plan.stage === 'start') {
      p.add('小测', '6 题全对，' + nextName(l) + '；没全对，接着做下面的', quizItems(l, ctx), { role: 'quiz' })
      p.spec(k, l.start, ctx, { merge: true, role: 'today', phase: 'check', half: '小测没全对再做' })
      reason = '新的一课。先做 6 题小测，全对这课就过了；没全对，照给家长那页讲一讲，接着做。'
    } else if (plan.stage === 'practice') {
      p.spec(k, l.today, ctx, { merge: true, role: 'today', half: '今天这课' })
      reason = '这一课换一张新题。错 2 题以内，明天就去下一课。'
    } else {
      p.spec(k, redoSpec(l, plan.cats), ctx, { merge: true, role: 'today', half: '今天只练' + plan.cats.slice(0, 3).map(x => '「' + CATS[x] + '」').join('') })
      reason = '上次' + plan.cats.slice(0, 3).map(x => '「' + CATS[x] + '」').join('') + '错得多，今天只练这个。这课最多连练 3 天，不过也往下走，错的以后再考。'
    }
    back()
    if (l.days) return wrap(plan, p.groups, reason) /* 短文占地方，这两天不混别的 */
    p.add('以前学过的', '看到就直接读', oldItems(c, k, errs.length > 2 ? 3 : 4, ctx), { role: 'old', mixed: true })
    return wrap(plan, p.groups, reason)

    function mix(c) {
      const m = mixItems(c, sheets, date, newCtx(seed, c.recent))
      const p = paper(null)
      p.add('前几天错的', '换了新题，再试一次', m.err, { role: 'err', mixed: true })
      p.add('新学的', '第 ' + c.newest + ' 课刚学过，趁热再练', m.fresh, { role: 'new', mixed: true })
      p.add('学过的混着练', '看到就直接读', m.old, { role: 'old', mixed: true })
      p.add('听一听，写一写', '看清前面的小字再做', m.hand, { role: 'hand', mixed: true })
      const lessons = p.groups.flatMap(g => g.items.map(it => it.lesson)).filter((n, i, a) => a.indexOf(n) === i).sort((a, b) => a - b)
      const errs = m.err.concat(m.hand).filter(it => it.again).length
      return wrap({ stage: 'mix', lesson: c.newest || c.lessons.filter(l => l.learned).pop().n, lessons }, p.groups,
        '学过的 ' + c.lessons.filter(l => l.learned).length + ' 课混着练，' + [errs && '前几天错的 ' + errs + ' 题先考', c.newest && '新学的第 ' + c.newest + ' 课多练几题', (errs || c.newest ? '其余' : '') + '挑最久没练的'].filter(Boolean).join('，') + '。')
    }

    function wrap(pl, groups, why) {
      const ll = LESSONS[pl.lesson - 1]
      return { id, date, mode: 'daily', version: D.version, focus: ll.dir, plan: { v: 2, of: LAST, ...pl },
        title: pl.stage === 'mix' ? '综合题' : pl.group ? '第 ' + ll.n + ' 课　' + groupOf(ll.n, pl.group).name : pl.stage === 'first' ? firstTitle(ll, pl.page) : ll.title, reason: why, groups, cards: [] }
    }
  }

  /* 分几张学的课，标题只写这一张的字母 */
  function firstTitle(l, page) { return '第 ' + l.n + ' 课　' + l.pages[page].map(p => p.letters).join('　') }

  /* 课程页点开的一张：paper = known 或 first（带第几张） */
  function lessonSheet(date, k, kind, page, options) {
    const o = options || {}
    const l = LESSONS[k - 1]
    const seed = o.seed || date + kind + (page || 0)
    if (l.du) {
      return { id: o.id || date + '-course', date, mode: 'lesson', version: D.version, focus: l.dir, plan: { v: 2, of: LAST, stage: 'paper', lesson: k },
        title: l.title, reason: l.one + '错 2 题以内，这课就过了。', groups: duGroups(l, seed), cards: [] }
    }
    if (l.fen) {
      const g = kind === 'group' ? groupOf(k, page) || l.groups[0] : null
      const p = paper(l)
      if (!g) p.add('小测', '8 题全对，这课就过了；混哪组，就印哪组的纸', quizItems(l, newCtx(seed)), { role: 'quiz' })
      return { id: o.id || date + '-course', date, mode: 'lesson', version: D.version, focus: l.dir,
        plan: { v: 2, of: LAST, stage: g ? 'group' : 'quiz', lesson: k, ...(g ? { group: g.key } : {}) },
        title: g ? '第 ' + k + ' 课　' + g.name : l.title, reason: g ? '四步走：单独读准，成对读，放进词里，再混在一起。' : '先测 8 题。全对就跳过这课；混哪组，就印哪组的纸。',
        groups: g ? fenGroups(k, g.key, seed) : p.groups, cards: [] }
    }
    return { id: o.id || date + '-course', date, mode: 'lesson', version: D.version, focus: l.dir,
      plan: { v: 2, of: LAST, stage: kind, lesson: k, ...(kind === 'first' ? { page: page || 0 } : {}) },
      title: kind === 'first' ? firstTitle(l, page || 0) : l.title, reason: kind === 'first' ? '没学过的从这张开始。' : '学过一点的直接做这张。最上面 6 题全对，这课就过了。',
      groups: kind === 'first' ? first(k, page || 0, seed) : known(k, seed), cards: [] }
  }

  /* 换一批题：知识点、题型、题数都不变 */
  function redraw(sheet, seed, id) {
    if (!sheet.plan || sheet.plan.v !== 2) return P.redraw(sheet, seed, id)
    sheet = up(sheet)
    if (sheet.plan.stage === 'paper') return { ...sheet, id, groups: duGroups(LESSONS[sheet.plan.lesson - 1], seed) }
    if (sheet.plan.lesson === 25 && ['start', 'practice'].includes(sheet.plan.stage)) {
      const now = storyGroups(LESSONS[24], seed, sheet.plan.page)[0]
      return { ...sheet, id, groups: sheet.groups.map(g => g.role === 'today' ? { ...g, items: now.items.map((it, i) => ({ ...it, id: g.items[i].id })) } : g) }
    }
    if (sheet.plan.stage === 'group') return { ...sheet, id, groups: fenGroups(sheet.plan.lesson, sheet.plan.group, seed) }
    if (sheet.plan.stage === 'first') { const { also, ...plan } = sheet.plan; return { ...sheet, id, plan, title: LESSONS[plan.lesson - 1].title, groups: first(plan.lesson, plan.page, seed) } }
    const old = sheet.groups.flatMap(g => g.items.flatMap(it => [it.text, it.ans, it.han].filter(Boolean)))
    const ctx = newCtx('redraw' + seed, new Set(sheet.groups.flatMap(g => g.items.map(it => it.text))))
    ctx.used = new Set(old)
    return { ...sheet, id, groups: sheet.groups.map(g => {
      const items = []
      g.items.forEach(it => {
        const turn = { ...ctx, seed: ctx.seed + it.id }
        const got = pick(it.t, it.lesson, 1, turn, it.pt)[0]
        if (it.lesson >= DU && !got) return items.push(it)
        if (it.lesson >= FEN && ['srow', 'circle', 'dletter'].includes(it.t)) return items.push(it) /* 这几种换一张时整张一起换，单题不动 */
        items.push({ kind: 'course', ...(got && !items.some(x => x.text === got.text) ? got : it), ...(it.again ? { again: 1 } : {}), id: it.id })
      })
      /* 认字母：四个里抽两个，换也要换得不重样 */
      return { ...g, items }
    }) }
  }

  /* ---------- 给页面用的话 ---------- */

  const STATE = { quiz: '小测全过', ok: '过了', old: '以前学过', moved: '学过，错的还在考' }
  function stateText(c, k) {
    const l = c.lessons[k - 1]
    if (l.passed) return { cls: l.passed === 'moved' ? 'due' : 'solid', text: STATE[l.passed] }
    if (k >= DU && l.stage) return { cls: 'due', text: '练了 ' + l.days + ' 天' }
    if (k >= FEN && l.tested) return { cls: 'due', text: '在练 ' + l.weak.filter(x => !l.done.has(x)).map(x => groupOf(k, x).name).join('、') }
    if (l.stage) return { cls: 'due', text: l.stage === 'first' ? '在学' : '练了 ' + l.days + ' 天' }
    if (l.learned) return { cls: 'solid', text: '学过' }
    return { cls: 'new', text: '没学' }
  }
  function progressText(sheets, marks, date, know) {
    const c = course(sheets, marks, date, know)
    const done = c.lessons.filter(l => l.learned).length
    return LAST + ' 课里学过 ' + done + ' 课 · ' + (c.open.length ? '错题还有 ' + c.open.length + ' 个' : '没有待练的错题')
  }
  /* 综合卷旁边的一句提醒（只说，不换卷）：错题攒多了 → 哪课老错 → 可以学下一课。date 是下一张卷的日子 */
  function remind(date, sheets, marks, know) {
    const c = course(sheets, marks, date, know)
    if (c.lessons.filter(l => l.learned).length < MIX_FROM) return null
    const bad = {}
    c.open.forEach(e => { bad[e.lesson] = (bad[e.lesson] || 0) + 1 })
    const worst = Object.keys(bad).map(Number).sort((a, b) => bad[b] - bad[a] || a - b)[0]
    if (c.due.length > 20) return { kind: 'full', lesson: worst, text: '错题攒了 ' + c.due.length + ' 个，先别学新课。第 ' + worst + ' 课错得最多，先把它补一补。' }
    if (worst && bad[worst] >= 3) return { kind: 'weak', lesson: worst, text: '第 ' + worst + ' 课还有 ' + bad[worst] + ' 个错题，建议再讲一遍。' }
    const todo = c.lessons.find(l => !l.learned)
    if (!todo) return null
    const since = c.newest ? c.lessons[c.newest - 1].since : ''
    const done = sheets.filter(s => s.plan && s.plan.stage === 'mix' && s.date < date && s.date >= since && rated(s, marks)).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3)
    if (done.length < 3) return null
    if (c.newest && done.flatMap(s => s.groups.flatMap(g => g.items.filter(it => it.lesson === c.newest && resultOf(marks, s, it) === 'miss'))).length > 1) return null
    return { kind: 'next', lesson: todo.n, text: (c.newest ? '第 ' + c.newest + ' 课练稳了，' : '最近练得不少了，') + '可以学第 ' + todo.n + ' 课了。' }
  }
  /* 错题本：按「第几课 · 哪一类」合起来 */
  function book(sheets, marks, date) {
    const c = course(sheets, marks, P.addDays(date, 1))
    const by = Object.create(null)
    Object.values(c.pool).filter(e => e.last).forEach(e => {
      const cat = e.lesson === 1 && e.t === 'syl' ? 'diao' : CAT[e.t]
      const fen = e.lesson >= FEN && e.lesson < DU ? groupOf(e.lesson, e.pt) : null
      const key = e.lesson + (fen ? fen.key : cat)
      const b = by[key] ||= { key: 'py-' + key, lesson: e.lesson, cat, label: '第 ' + e.lesson + ' 课 · ' + (fen ? fen.name : CATS[cat]), n: 0, texts: [], first: e.first, last: e.last, stage: 0, due: null }
      b.n += e.n
      b.texts.push(...e.texts.filter(t => !b.texts.includes(t)))
      if (e.first < b.first) b.first = e.first
      if (e.last > b.last) b.last = e.last
      if (e.stage) {
        b.stage = b.stage === 1 || e.stage === 1 ? 1 : 2
        if (!b.due || e.due < b.due) b.due = e.due
      }
    })
    return Object.values(by).map(b => ({ ...b, texts: b.texts.map(t => t.replace(/^[听写标改查]\u00a0/, '')), due: b.due || date }))
  }
  /* 打完分：错在哪一类、错了哪几个字母，视频里对应哪一小段（有视频才有） */
  function advice(sheet, marks) {
    const cats = {}
    const pts = []
    for (const g of sheet.groups) for (const it of g.items) {
      if (resultOf(marks, sheet, it) !== 'miss') continue
      const m = marks[sheet.id][it.id]
      cats[it.cat] = (cats[it.cat] || 0) + 1
      /* 声调题错了，先看讲声调的那一章；听写错了多半也是标错，放最后（登记里的知识点写 tone；第 14 课起另有自己的知识点） */
      const tone = () => { if (it.lesson < FEN && !pts.some(x => x.pt === 'tone' && x.lesson === it.lesson)) pts.push({ lesson: it.lesson, pt: 'tone' }) }
      if (it.cat === 'diao') tone()
      points(it, Array.isArray(m.syl) ? m.syl : null).forEach(p => { if (!pts.some(x => x.pt === p.pt && x.lesson === p.lesson)) pts.push({ lesson: p.lesson, pt: p.pt }) })
      if (it.t === 'dict') tone()
    }
    const segs = pts.flatMap(p => S.pinyinVideos ? S.pinyinVideos.segs(p.lesson, p.pt) : [])
    return { cats: Object.keys(cats).sort((a, b) => cats[b] - cats[a]).map(c => ({ cat: c, name: CATS[c], n: cats[c] })), pts, segs: segs.filter((s, i, a) => a.findIndex(x => x.label === s.label) === i) }
  }

  /* 喇叭的文件名：bà → ba4，lǜ → lv4，dì tú → di4-tu2，字母 b → b1 */
  function audioKey(s) { return s.split(' ').map(x => bare(x).replace(/ü/g, 'v') + (toneOf(x) || 1)).join('-') }
  /* 第 k 课所有要听的 [文件名, 词] */
  function audioOf(k) {
    const l = LESSONS[k - 1]
    if (l.du) return ['dsyl', 'dword2'].flatMap(t => k === 27 ? bank(t, k) : []).map(it => [audioKey(it.ans), it.han || ''])
    const all = l.fen ? l.groups.flatMap(g => ['ear', 'dict', 'dletter', 'hmark'].flatMap(t => t === 'dletter' && g.side !== 'shape' || t === 'hmark' && g.side !== 'tone' ? [] : fenBank(t, g))) : bank('ear', k).concat(bank('dict', k))
    return all.map(it => [audioKey(it.ans), it.han || ''])
  }

  S.pinyinCourse = { up, lessonFor, FEN, DU, groupOf, sideOf, fenBank, fenGroups, fenSpec, audioKey, audioOf, LAST, PARTS, NAMES, LESSONS, CATS, CAT, WORDS, PRINT, parse, lessonOf, bare, toneOf, withTone, joined, real, bank, confuse, points, known, first,
    course, next, daily, remind, MIX_FROM, isHand, lessonSheet, redraw, stateText, progressText, book, advice, rated }
})(typeof window !== 'undefined' ? window : globalThis)
