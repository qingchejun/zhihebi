/**
 * 拼音新课：认拼音 7 课（25 课里的第 1～7 课）的内容、出题和每日练习机制（2026-12-25，细目见「拼音25课细目」）。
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
  const LAST = 7 /* 现在做到第几课；后面的课做好了往上加 */

  /* ---------- 25 课目录 ---------- */

  const PARTS = [
    { name: '认拼音', from: 1, to: 7 }, { name: '分清楚', from: 8, to: 13 },
    { name: '读熟练', from: 14, to: 19 }, { name: '写得对、用得上', from: 20, to: 25 }
  ]
  const NAMES = ['a o e i u ü', 'b p m f d t n l', 'g k h j q x', 'z c s zh ch sh r y w', 'ai ei ui ao ou iu ie üe er',
    'an en in un ün', 'ang eng ing ong', '长得像的字母', 'n 和 l', '平舌翘舌', '前后鼻音', '韵母双胞胎', '四个声调',
    '两拼三拼直接读', '整体认读音节', '词语连着读', '轻声、儿化和变调', '读句子', '读短文',
    '标调和 ü 的写法', '听音写拼音', '看词语写拼音', '隔音符号和大写', '查字典', '拼音打字']

  /* ---------- 前 7 课 ----------
   * pages：「第一次学」印几张，每张上有哪几段。段：letters 认和写；demo 示范怎么拼；join 拼一拼（抽几个）；
   *   whole 整个读（只放 16 个整体认读）；extra 单独要记的读法；drop ü 摘两点；mark 标声调；pair 成对读
   * known：「已经学过」小测以外的题；today：每日一张里「今天这课」；start：小测当天接着做的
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
    { n: 2, old: [3, 4], free: true,
      pages: [[{ letters: 'b p m f', demo: 'm ā', join: 3, pool: 'b à|p á|f ú|b ǐ|p í|f ǎ|b ā|p à|f ù', by: 'b p f' },
        { letters: 'd t n l', demo: 'd ì', join: 3, pool: 't ǔ|n ǐ|l ù|t ā|n ǚ|l ǐ|t í|n á|l ǜ', by: 't n l' }]],
      quiz: { letter: 2, syl: 2, word: 1, dict: 1 },
      known: { row: 1, syl: 6, word: 3, pick: 4, fill: 2, dict: 2 },
      today: { row: 1, syl: 2, word: 2, pick: 1, ear: 2, fill: 1, dict: 1 }, start: { row: 1, word: 1, pick: 2, ear: 2 },
      teach: [['两个音怎么拼成一个', '前面的音读得又轻又短，后面的音读得响，中间不停。先慢慢说 m、ā，再越说越快，就成了 mā。'],
        ['有气没气', '撕一条薄纸放在嘴前。读 p、t，纸会飘起来；读 b、d，纸几乎不动。']],
      wrong: [['b 和 d 认反', '看圆肚子在竖线哪一边：b 在右边，d 在左边。'], ['拼起来不会', '回到「第一次学」的「拼一拼」，两只手碰一下再读。'],
        ['n 和 l 混', '捏住鼻子试：n 读不出来，l 照样能读。现在分不清不要紧，第 9 课专门练。']] },
    { n: 3, old: [5, 6],
      pages: [[{ letters: 'g k h', demo: 'g u ā', join: 3, pool: 'h é|k ǔ|g ē|h u à|g u ó|h u ǒ|h ǔ|k ě|d u ō|t u ō|h u ā', by: '2 3 3', tip: '手指点三下，中间的音不能丢' },
        { letters: 'j q x', join: 3, demo: 'j i ā', pool: 'j ī|q í|x ǐ|x i à|x ī|q ì|j ǐ|x i ā', by: '2 2 3', drop: 'j q x', tip: 'ia 也是三拼，手指点三下' }]],
      quiz: { letter: 2, syl: 2, word: 1, dict: 1 },
      known: { row: 1, syl: 6, word: 3, pick: 2, fill: 2, uv: 1, dict: 2 },
      today: { row: 1, syl: 2, word: 1, pick: 1, ear: 1, fill: 1, uv: 1, dict: 1 }, start: { row: 1, word: 1, fill: 1, uv: 1, ear: 2 },
      teach: [['三个音怎么拼', '手指点三下：g、u、ā，越点越快，连成 guā。中间的 u 一丢，就成了 gā。'],
        ['两点什么时候摘', 'ü 见 j q x，两点摘下来，样子像个 u，还要读成 ü。']],
      wrong: [['guā 读成 gā', '丢了中间的音。手指点三下，慢慢读，一个也不能少。'], ['ju 读成「猪」', '心里先读 ü，再接 j。看到 j q x 后面的 u，都读 ü。'],
        ['q 和 p、g 认混', 'q 的半圆在左边，竖直直的；g 的竖有弯钩；p 的半圆在右边。']] },
    { n: 4, old: [7, 8, 9],
      pages: [[{ letters: 'z c s', demo: 'z ú', join: 3, pool: 'c ā|s ù|z u ò|z ǔ|c u ò|s è|c ū', by: '2 2 3', whole: 'zǐ cì sì zì cí sī', wn: 3 }],
        [{ letters: 'zh ch sh r', demo: 'zh ú', join: 5, pool: 'ch ē|sh ū|r è|zh ù|ch á|sh ù|zh u ō|sh u ō|ch ū|sh ā|r ù', by: '2 2 2 2 3', whole: 'zhǐ chī shí rì zhī chǐ shì', wn: 4 }],
        [{ letters: 'y w', demo: 'y á', join: 3, pool: 'w ǒ|y ā|w á|w à|y ǎ|w ā', by: '2 2 2', whole: 'yī wǔ yú yǐ wū yǔ', wn: 3 }]],
      quiz: { letter: 2, syl: 2, word: 1, dict: 1 },
      known: { row: 1, whole: 4, syl: 3, word: 3, pick: 4, dict: 2 },
      today: { row: 1, whole: 2, syl: 1, word: 2, pick: 1, ear: 2, dict: 1 }, start: { row: 1, whole: 2, word: 1, pick: 1, ear: 1 },
      teach: [['舌头放哪', 'z c s 舌尖放平，zh ch sh r 舌尖往上翘。现在知道不一样就行，第 10 课专门练。'],
        ['整个读，不拼', 'zi ci si　zhi chi shi ri　yi wu yu，这 10 个看到就直接读，不拆开。yu 里的 u 读 ü。']],
      wrong: [['把 zi 拿去拼', '告诉孩子这是一家人，不分开。指着整个 zi，一口读出来。'], ['yu 读成「衣乌」', 'yu 就是 ü 穿了件 y 的外衣，还读 ü。'],
        ['平舌翘舌分不清', '先不纠正，以后做第 10 课。']] },
    { n: 5, old: [10, 11, 12],
      pages: [[{ letters: 'ai ei ui', demo: 'b ái', join: 3, pool: 'm èi|h ēi|sh uǐ|k āi|d uì|f ēi|l ái|z uì|h ǎi', by: 'ai ei ui', mark: 'ai ei ui' }],
        [{ letters: 'ao ou iu', demo: 'm āo', join: 5, pool: 'g ǒu|l iù|h ǎo|sh ǒu|n iú|x i ǎo|t óu|q iú|n i ǎo|d āo|t i ào', by: 'ao ou iu ou iao', mark: 'ao ou iu' }],
        [{ letters: 'ie üe er', demo: 'x ié', join: 3, pool: 'j iě|x ué|q iè|j ié|t iě|x uě|x iě|q uè', by: 'ie üe ie', whole: 'yè yuè yé yě', wn: 3, extra: ['er 自己读', '前面不加别的字母，舌尖卷起来', 'èr ěr ér', 2], mark: 'ie üe' }]],
      quiz: { letter: 2, syl: 2, word: 1, dict: 1 },
      known: { row: 1, syl: 6, word: 3, mark: 3, pick: 4, dict: 2 },
      today: { row: 1, syl: 2, word: 2, mark: 2, pick: 1, ear: 1, dict: 1 }, start: { row: 1, word: 1, mark: 2, pick: 1, ear: 1 },
      teach: [['两个音滑过去', '从前一个音滑到后一个音，中间不断。a 到 i，嘴慢慢合上，就是 ai。'],
        ['声调标在哪', '先找 a；没有 a，找 o 和 e；i 和 u 在一起，标在后面那个。所以是 liù、shuǐ。']],
      wrong: [['iu 和 ui 标错', '都标在后面那个字母上：iu 标 u，ui 标 i。'], ['ei 和 ie 认反', '谁在前面，嘴就从谁开始。ei 从 e 开始，ie 从 i 开始。'],
        ['er 读成 ei', 'er 读的时候舌尖要卷起来，ei 不卷。']] },
    { n: 6, old: [13],
      pages: [[{ letters: 'an en in un ün', demo: 'sh ān', join: 5, pool: 'm én|l ín|ch ūn|q ún|k àn|x īn|b ěn|l ún|t i ān|q ín|s ǎn|j ūn|g u ān|n i án', by: 'en in un ün 3', whole: 'yuán yīn yún yǐn yuǎn yùn', wn: 3, extra: ['yan 要记住', '写的是 a，读起来像「烟」，别拆开拼', 'yān yǎn yàn', 2] }]],
      quiz: { letter: 2, syl: 2, word: 1, dict: 1 },
      known: { row: 1, syl: 6, word: 3, fill: 4, ear: 2, dict: 2 },
      today: { row: 1, syl: 2, word: 2, pick: 1, fill: 1, ear: 2, dict: 1 }, start: { row: 1, word: 1, pick: 2, ear: 2 },
      teach: [['最后舌尖顶住', '先读前面的音，舌尖马上顶住上牙后面，声音从鼻子出来。'],
        ['yan 怎么读', 'yan 和 ian 写的是 a，读起来嘴没有张那么大，像「烟」。直接记住「烟」这个音。'],
        ['un 有时是 ün', 'un 跟在 j q x y 后面，其实是 ün：jun、qun、xun、yun。']],
      wrong: [['yan 读成「衣安」', '别拆开拼。读「烟、眼、燕」，都是它。'], ['jun 读成 zhun', '心里先读 ün，再接 j。'],
        ['un 和 ün 混', '看前面是谁：j q x y 后面的都读 ün，别的读 un。']] },
    { n: 7, old: [14],
      pages: [[{ letters: 'ang eng ing ong', demo: 'f ēng', join: 5, pool: 'b āng|d ēng|x īng|h óng|l óng|t áng|q īng|j i āng|h u áng|x i óng|m íng|l ěng|ch u áng|x i ǎng', by: 'ang ing ong 3 3', whole: 'yīng yǐng yíng', wn: 2, pair: 'lán láng|shān shāng|fàn fàng|tán táng' }]],
      quiz: { letter: 2, syl: 2, word: 1, dict: 1 },
      known: { row: 1, syl: 6, word: 3, mix: 1, fill: 4, dict: 2 },
      today: { row: 1, syl: 1, word: 2, mix: 1, pick: 1, fill: 1, ear: 2, dict: 1 }, start: { row: 1, word: 1, pick: 2, ear: 2 },
      teach: [['最后舌根往后抬', '先读前面的音，舌根往后抬，嘴不闭，声音从鼻子出来。'],
        ['an 和 ang', '读完 an，舌尖顶在前面；读完 ang，舌头在后面，嘴还张着。现在只比这一组，第 11 课再细练。']],
      wrong: [['ing 读成 in', '最后别把舌尖顶上去，嘴张着，舌根往后抬。'], ['ong 写成 eng', '嘴是圆的写 ong，嘴是扁的写 eng。'],
        ['黄 huáng 读成 háng', '丢了中间的音。手指点三下：h、u、áng。']] }
  ]
  LESSONS.forEach(l => {
    l.dir = 'py-' + l.n; l.letters = NAMES[l.n - 1].split(' '); l.label = NAMES[l.n - 1]
    /* 标题里一段一段隔开：b p m f　d t n l */
    l.title = '第 ' + l.n + ' 课　' + l.pages.flat().map(p => p.letters).join('　')
  })

  /* 视频：做好一课登记一课。segs 的 at 是从第几秒开始，打分错了哪个字母就跳到哪一小段 */
  const VIDEOS = {}

  const CATS = { zi: '认字母', pin: '拼读', diao: '声调', ting: '听', xie: '写' }
  const CAT = { letter: 'zi', row: 'zi', trace: 'zi', syl: 'pin', word: 'pin', join: 'pin', whole: 'pin', mix: 'pin', pair: 'pin', pick: 'pin', uv: 'pin', uvp: 'pin',
    tone4: 'diao', home: 'diao', mark: 'diao', ear: 'ting', dict: 'xie', fill: 'xie', drop: 'xie' }

  /* ---------- 音节：拆、拼、算第几课 ---------- */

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
          const levels = [ini ? LEVEL[ini] : 0, LEVEL[fin], med ? 3 : 0]
          let lesson = Math.max(...levels)
          if (b === 'ye') lesson = 5 /* ye 和 ie 一起学 */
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

  /* 容易听错、看错的：只放这一课已经学过的，平翘舌、n l、前后鼻音留给第 9～11 课 */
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
  /* 一课一种题的全部候选，每条已经是一道题（还没有题号） */
  function bank(t, k) {
    const key = t + k
    if (banks[key]) return banks[key]
    const l = LESSONS[k - 1]
    let out = []
    const mk = (text, pt, more) => ({ t, text, lesson: k, pt, cat: k === 1 && t === 'syl' ? 'diao' : CAT[t], ...more })
    const list = SYL.filter(e => e.lesson === k)
    if (t === 'letter' || t === 'trace') out = l.letters.map(x => mk(x, x))
    else if (t === 'syl') out = k === 1 ? VOWELS.map(v => mk(v, bare(v))) : list.filter(e => k !== 4 || !WHOLE.has(bare(e.s))).map(e => mk(e.s, e.pt, { far: e.hard }))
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
      out = list.concat(SYL.filter(e => e.lesson === 2)).filter(e => !e.med && (e.fin === 'u' || (e.fin === 'ü' && 'jqx'.includes(e.ini)))).map(e => mk(e.s, e.fin, { ans: e.fin }))
    } else if (t === 'fill') {
      WORDS.filter(w => w.lesson === k && w.han.length < 3 && Array.from(w.han).every(c => PRINT.has(c))).forEach(w => {
        const syl = w.py.split(' ')
        syl.forEach((s, i) => {
          const x = parse(s)
          if (x.lesson !== k || !x.tone || WHOLE.has(bare(s))) return
          let a, z, ans
          if (k === 3) { if (!x.med) return; a = x.ini; ans = x.med; z = s.slice(x.ini.length + 1) } /* 补中间的音 */
          else if (k < 5) { if (!x.ini) return; a = ''; ans = x.ini; z = s.slice(x.ini.length) } /* 补声母 */
          else { if (!x.ini) return; a = s.slice(0, x.ini.length + x.med.length); ans = s.slice(a.length); z = '' } /* 补韵母，声调一起写 */
          out.push(mk(w.han + NB + ans, x.pt, { han: w.han, ans, syl: syl.map((y, j) => j === i ? [a, z] : y) }))
        })
      })
    }
    return (banks[key] = out)
  }

  /* 抽 n 道：字母尽量不重样，这张卷上出现过的音不再出，最近几天考过的放后面 */
  function pick(t, k, n, ctx, pt) {
    const seed = ctx.seed + t + k
    if (t === 'row') return [{ t, text: shuffle(LESSONS[k - 1].letters, seed).join(' '), lesson: k, pt: '', cat: 'zi' }]
    if (t === 'home') {
      const out = [1, 2, 3, 4].flatMap(tone => shuffle(VOWELS.filter(v => toneOf(v) === tone), seed).slice(0, 2))
      return [{ t, text: shuffle(out, seed + 'x').join(' '), lesson: k, pt: '', cat: 'diao' }]
    }
    if (t === 'uv') {
      const all = shuffle(bank('uvp', 3), seed)
      const half = u => all.filter(x => x.pt === u).filter((x, i, a) => a.findIndex(y => bare(y.text) === bare(x.text)) === i).slice(0, 3)
      return [{ t, text: shuffle(half('u').concat(half('ü')), seed + 'x').map(x => x.text).join(' '), lesson: k, pt: '', cat: 'pin' }]
    }
    if (t === 'mix') {
      const out = [2, 3, 4, 5, 6, 7].map(j => pick('syl', j, 1, ctx)[0].text)
      return [{ t, text: shuffle(out, seed + 'x').join(' '), lesson: k, pt: '', cat: 'pin' }]
    }
    const rank = x => (ctx.recent && ctx.recent.has(x.text) ? 4 : 0) + (x.far || 0)
    let list = shuffle(bank(t, k), seed)
    if (pt) { const same = list.filter(x => x.pt === pt); if (same.length) list = same }
    list = list.map((x, i) => [rank(x), i, x]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2])
    const out = []
    const seen = Object.create(null)
    const sound = x => x.han && x.ans && t === 'fill' ? x.han : x.ans || x.text
    while (out.length < n) {
      let best = null
      let score = Infinity
      for (const x of list) {
        if (out.includes(x)) continue
        const free = !ctx.used.has(sound(x)) && !(x.han && ctx.used.has(x.han))
        const s = (seen[x.pt] || 0) + (free ? 0 : 100)
        if (s < score) { best = x; score = s }
      }
      if (!best || (score >= 100 && out.length && n > 1 && t !== 'letter')) break
      out.push(best)
      seen[best.pt] = (seen[best.pt] || 0) + 1
      ctx.used.add(sound(best))
      if (best.han) ctx.used.add(best.han)
    }
    return out.map(x => {
      const { far, ...it } = x
      return it.opts ? { ...it, opts: shuffle(it.opts, seed + it.text) } : it
    })
  }

  /* ---------- 一种题一栏：标题、提示 ---------- */

  const HEAD = {
    row: ['一口气读', k => k === 1 ? '卡住的圈出来' : k < 5 ? '读得又轻又短，卡住的圈出来' : '读得又快又准，卡住的圈出来'],
    syl: ['直接读', k => k === 1 ? '看准声调再读' : k === 3 ? '有两个音的，也有三个音的，先在心里拼' : '先在心里拼，再一口读出来'],
    whole: ['整个读', () => '不拼，看到就读'], word: ['读词语', () => '读完说一说意思'], mix: ['大混读', () => '前面学过的都在里面，一口气读完'],
    pick: ['分一分', () => '选对的读音，圈出来'], ear: ['听一听', () => '听到哪个，圈哪个'], home: ['送回家', () => '按声调写到格子里，每格两个'],
    uv: ['分一分', () => '里面的 u 读 u 还是读 ü？写到格子里'], uvp: ['读 u 还是读 ü', () => '圈出来'],
    fill: ['', k => k === 3 ? '看着汉字，填上少的那个字母' : k < 5 ? '看着汉字，填上少的那个字母' : '看着汉字，填上后半边，声调也要标'],
    mark: ['戴声调帽', () => '按写的声调标上去'], dict: ['听写', () => '听一个，写一个，声调也要标'], letter: ['认一认', () => '看到就读'],
    trace: ['认一认，写一写', () => '指着读三遍，描两个，自己写一个'], tone4: ['跟着手势读', () => ''], join: ['拼一拼', () => '两只手碰一下，两个音连成一个'],
    drop: ['摘掉两点', () => 'ü 见到 j q x，两点摘下来，写成 u，还读 ü'], pair: ['成对读', () => '舌尖顶住的是前一个，舌头在后面的是后一个']
  }
  function head(t, k) {
    const h = HEAD[t]
    return { label: t === 'fill' ? (k === 3 ? '补中间的音' : k < 5 ? '补声母' : '补韵母') : h[0], tip: h[1](k) }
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
          const h = head(t, k)
          const items = pick(t, k, spec[t], ctx)
          /* 每日一张：只有一两道的题型合成一栏，每题前面写清楚做什么，省出地方 */
          if (more.merge && ['pick', 'fill', 'dict', 'uvp'].includes(t) && spec[t] < 3) rest.push(...items)
          else put(h.label, h.tip, items)
        })
        put('分一分，写一写', '看清前面的小字再做', rest, { mixed: true })
      }
    }
  }
  const READ = ['row', 'syl', 'whole', 'word', 'mix']
  function split(spec) {
    const a = {}
    const b = {}
    Object.keys(spec).forEach(t => { (READ.includes(t) ? a : b)[t] = spec[t] })
    return [a, b]
  }
  function quizItems(l, ctx) { return Object.keys(l.quiz).flatMap(t => pick(t, l.n, l.quiz[t], ctx)) }
  function newCtx(seed, recent) { return { seed: String(seed), used: new Set(), recent } }
  function lower(l) { return l.known.ear ? '听和写' : l.known.pick || l.known.uv ? '分和写' : '写' }
  function nextName(l) { return l.n < LESSONS.length ? '就去第 ' + (l.n + 1) + ' 课' : '前 7 课就学完了' }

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
    const segs = l.pages[page]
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
    const at = idx && idx.length ? idx : cut.map((_, i) => i)
    const one = (t, s) => { const x = parse(s); return x && { t: x.lesson === 1 && t === 'word' ? 'syl' : t, lesson: x.lesson, pt: x.pt, text: s } }
    const map = fn => at.map(i => cut[i]).filter(Boolean).map(fn).filter(Boolean)
    if (item.t === 'row' || item.t === 'trace') return map(x => ({ t: 'letter', lesson: item.lesson, pt: x, text: x }))
    if (item.t === 'word') return map(s => toneOf(s) ? one('word', s) : null).concat(at.every(i => !toneOf(cut[i] || '')) ? [{ t: 'word', lesson: item.lesson, pt: item.pt, text: item.text }] : [])
    if (['mix', 'home', 'tone4', 'pair'].includes(item.t)) return map(s => one('syl', s))
    if (item.t === 'uv') return map(s => ({ t: 'uvp', lesson: 3, pt: parse(s).fin, text: s }))
    if (item.t === 'join' || item.t === 'whole') { const e = one('syl', item.text); return e ? [e.lesson === 4 && WHOLE.has(bare(item.text)) ? { ...e, t: 'whole' } : e] : [] }
    if (item.t === 'drop') return [{ t: 'uvp', lesson: 3, pt: 'ü', text: item.text }]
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

  function course(sheets, marks, date) {
    const lessons = LESSONS.map(l => ({ n: l.n, passed: null, need: false, pages: new Set(), days: 0, stage: null, cats: [], seen: null }))
    const pool = Object.create(null)
    const recent = new Set()
    let last = null

    const old = P.course(sheets, marks, date)
    const solid = P.derive(sheets, marks, date)
    LESSONS.forEach((l, i) => {
      if (l.old.every(n => {
        const s = solid[D.lessons[n - 1].directions[0]]
        return old.tested[n] === 'ok' || old.taught.has(n) || (s && s.streak >= 2)
      })) lessons[i].passed = 'old'
    })
    old.open.forEach(e => { const x = fromOld(e); if (x) pool[keyOf(x)] = { ...x, stage: e.stage, due: e.due, n: e.n, text: e.text, first: null, last: null } })
    if (old.last) last = old.last

    const list = sheets.filter(s => s.plan && s.plan.v === 2 && s.date < date && rated(s, marks))
      .sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id))
    for (const sheet of list) {
      if (!last || sheet.date > last) last = sheet.date
      const now = lessons[sheet.plan.lesson - 1]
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
      if (!now || now.passed) continue
      const stage = sheet.plan.stage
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
    const open = Object.values(pool).filter(e => e.stage > 0)
    const due = open.filter(e => e.due <= date).sort((a, b) => a.due.localeCompare(b.due) || keyOf(a).localeCompare(keyOf(b)))
    return { lessons, pool, open, due, recent, last }
  }

  /* 今天该干什么 */
  function next(c, opts) {
    const now = c.lessons.find(l => !l.passed)
    if (!now) return { stage: 'keep', lesson: LAST }
    const l = LESSONS[now.n - 1]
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
      if (l.n === 3 && c === 'pin') s = { syl: 3, word: 2, uv: 1 }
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
      const t = l === 1 ? 'syl' : turn[i % 4]
      const got = pick(t, l, 1, ctx)[0]
      if (got && !out.some(x => x.text === got.text)) out.push(got)
    }
    return out
  }

  function daily(date, sheets, marks, options) {
    const o = options || {}
    const seed = String(o.seed || date)
    const id = o.id || date + '-daily'
    if (o.free) {
      /* 免费版不能打分：按顺序一天一课往后走 */
      const prev = sheets.filter(s => s.plan && s.plan.v === 2 && s.mode === 'daily' && s.date < date).sort((a, b) => a.date.localeCompare(b.date)).pop()
      const k = prev ? prev.plan.lesson % LAST + 1 : 1
      return wrap({ stage: 'known', lesson: k }, known(k, seed), '按顺序，今天练第 ' + k + ' 课。最上面 6 题全对，下面就不用做。')
    }
    const c = course(sheets, marks, date)
    const plan = next(c, o)
    const k = plan.lesson
    const l = LESSONS[k - 1]
    if (plan.stage === 'keep' && !c.due.length && c.last && c.last >= P.addDays(date, -1)) return null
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
    if (plan.stage === 'keep') {
      back()
      p.add('以前学过的', '看到就直接读', oldItems(c, 0, 10, ctx), { role: 'old', mixed: true })
      p.add('大混读', '前面学过的都在里面，一口气读完', pick('mix', LAST, 1, ctx), { role: 'old' })
      return wrap(plan, p.groups, '前 7 课都学完了，隔一天读一张，不会忘；错的题会回头再考。')
    }
    if (plan.stage === 'start') {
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
    p.add('以前学过的', '看到就直接读', oldItems(c, k, errs.length > 2 ? 3 : 4, ctx), { role: 'old', mixed: true })
    return wrap(plan, p.groups, reason)

    function wrap(pl, groups, why) {
      const ll = LESSONS[pl.lesson - 1]
      return { id, date, mode: 'daily', version: D.version, focus: ll.dir, plan: { v: 2, ...pl },
        title: pl.stage === 'keep' ? '前 7 课混着练' : pl.stage === 'first' ? firstTitle(ll, pl.page) : ll.title, reason: why, groups, cards: [] }
    }
  }

  /* 分几张学的课，标题只写这一张的字母 */
  function firstTitle(l, page) { return '第 ' + l.n + ' 课　' + l.pages[page].map(p => p.letters).join('　') }

  /* 课程页点开的一张：paper = known 或 first（带第几张） */
  function lessonSheet(date, k, kind, page, options) {
    const o = options || {}
    const l = LESSONS[k - 1]
    const seed = o.seed || date + kind + (page || 0)
    return { id: o.id || date + '-course', date, mode: 'lesson', version: D.version, focus: l.dir,
      plan: { v: 2, stage: kind, lesson: k, ...(kind === 'first' ? { page: page || 0 } : {}) },
      title: kind === 'first' ? firstTitle(l, page || 0) : l.title, reason: kind === 'first' ? '没学过的从这张开始。' : '学过一点的直接做这张。最上面 6 题全对，这课就过了。',
      groups: kind === 'first' ? first(k, page || 0, seed) : known(k, seed), cards: [] }
  }

  /* 换一批题：知识点、题型、题数都不变 */
  function redraw(sheet, seed, id) {
    if (!sheet.plan || sheet.plan.v !== 2) return P.redraw(sheet, seed, id)
    if (sheet.plan.stage === 'first') return { ...sheet, id, groups: first(sheet.plan.lesson, sheet.plan.page, seed) }
    const old = sheet.groups.flatMap(g => g.items.flatMap(it => [it.text, it.ans, it.han].filter(Boolean)))
    const ctx = newCtx('redraw' + seed, new Set(sheet.groups.flatMap(g => g.items.map(it => it.text))))
    ctx.used = new Set(old)
    return { ...sheet, id, groups: sheet.groups.map(g => {
      const items = []
      g.items.forEach(it => {
        const turn = { ...ctx, seed: ctx.seed + it.id }
        const got = pick(it.t, it.lesson, 1, turn, it.pt)[0]
        items.push({ kind: 'course', ...(got && !items.some(x => x.text === got.text) ? got : it), id: it.id })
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
    if (l.stage) return { cls: 'due', text: l.stage === 'first' ? '在学' : '练了 ' + l.days + ' 天' }
    return { cls: 'new', text: '没学' }
  }
  function progressText(sheets, marks, date) {
    const c = course(sheets, marks, date)
    const done = c.lessons.filter(l => l.passed).length
    return '前 7 课过了 ' + done + ' 课 · ' + (c.open.length ? '错题还有 ' + c.open.length + ' 个' : '没有待练的错题')
  }
  /* 错题本：按「第几课 · 哪一类」合起来 */
  function book(sheets, marks, date) {
    const c = course(sheets, marks, P.addDays(date, 1))
    const by = Object.create(null)
    Object.values(c.pool).filter(e => e.last).forEach(e => {
      const cat = e.lesson === 1 && e.t === 'syl' ? 'diao' : CAT[e.t]
      const key = e.lesson + cat
      const b = by[key] ||= { key: 'py-' + key, lesson: e.lesson, cat, label: '第 ' + e.lesson + ' 课 · ' + CATS[cat], n: 0, texts: [], first: e.first, last: e.last, stage: 0, due: null }
      b.n += e.n
      b.texts.push(...e.texts.filter(t => !b.texts.includes(t)))
      if (e.first < b.first) b.first = e.first
      if (e.last > b.last) b.last = e.last
      if (e.stage) {
        b.stage = b.stage === 1 || e.stage === 1 ? 1 : 2
        if (!b.due || e.due < b.due) b.due = e.due
      }
    })
    return Object.values(by).map(b => ({ ...b, texts: b.texts.map(t => t.replace(/^[听写]\u00a0/, '')), due: b.due || date }))
  }
  /* 打完分：错在哪一类、错了哪几个字母，视频里对应哪一小段（有视频才有） */
  function advice(sheet, marks) {
    const cats = {}
    const pts = []
    for (const g of sheet.groups) for (const it of g.items) {
      if (resultOf(marks, sheet, it) !== 'miss') continue
      const m = marks[sheet.id][it.id]
      cats[it.cat] = (cats[it.cat] || 0) + 1
      points(it, Array.isArray(m.syl) ? m.syl : null).forEach(p => { if (!pts.some(x => x.pt === p.pt && x.lesson === p.lesson)) pts.push({ lesson: p.lesson, pt: p.pt }) })
    }
    const segs = pts.flatMap(p => ((VIDEOS[p.lesson] || {}).segs || []).filter(s => s.pts.includes(p.pt)).map(s => ({ ...s, lesson: p.lesson, src: s.src || VIDEOS[p.lesson].src })))
    return { cats: Object.keys(cats).sort((a, b) => cats[b] - cats[a]).map(c => ({ cat: c, name: CATS[c], n: cats[c] })), pts, segs: segs.filter((s, i, a) => a.findIndex(x => x.label === s.label) === i) }
  }

  S.pinyinCourse = { LAST, PARTS, NAMES, LESSONS, VIDEOS, CATS, CAT, WORDS, PRINT, parse, lessonOf, bare, toneOf, withTone, joined, real, bank, confuse, points, known, first,
    course, next, daily, lessonSheet, redraw, stateText, progressText, book, advice, rated }
})(typeof window !== 'undefined' ? window : globalThis)
